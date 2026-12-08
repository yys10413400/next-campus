import Phaser from 'phaser';
import { AMBIENCE } from '../../config/ambience';
import type { BuildingDef, MapDef } from '../../core/types';

/**
 * 입체감 효과 (그림자·나무 흔들림·구름 그림자). 수치는 config/ambience.ts.
 * 3D 엔진 없이 2D 이미지와 간단한 계산만 쓴다.
 */

const CLOUD_KEY = 'fx-cloud-shadow';
const HAZE_KEY = 'fx-distance-haze';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

interface SwayItem {
  img: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image | null;
  shadowBaseAngle: number;
  period: number;
  phase: number;
  near: boolean;
  brushAt: number;
}

interface Cloud {
  img: Phaser.GameObjects.Image;
  w: number;
}

export class Ambience {
  private sway: SwayItem[] = [];
  private clouds: Cloud[] = [];
  private haze: Phaser.GameObjects.Image | null = null;
  private readonly motion: boolean;

  constructor(
    private scene: Phaser.Scene,
    private map: MapDef,
    private shadowDepth: number,
    private cloudDepth: number,
  ) {
    this.motion = !prefersReducedMotion();
  }

  /** 세워진 소품(나무·정원등)에 길게 누운 그림자를 달고, 나무면 흔들림 대상에 넣는다 */
  addProp(kind: string, img: Phaser.GameObjects.Image) {
    const c = AMBIENCE.castShadow;
    let shadow: Phaser.GameObjects.Image | null = null;
    if (c.enabled && c.kinds.includes(kind)) {
      shadow = this.scene.add
        .image(img.x, img.y, img.texture.key)
        .setOrigin(0.5, 1)
        .setDisplaySize(img.displayWidth, img.displayHeight * c.length)
        .setTint(c.color)
        .setTintMode(Phaser.TintModes.FILL)
        .setAlpha(c.alpha)
        .setDepth(this.shadowDepth);
      // 아래로 뒤집어 바닥에 눕히고, 빛이 왼쪽 위에서 오므로 오른쪽 아래로 기울인다
      shadow.scaleY = -Math.abs(shadow.scaleY);
      shadow.setAngle(-c.angleDeg);
    }
    const t = AMBIENCE.treeSway;
    if (t.kinds.includes(kind) && t.enabled && this.motion) {
      this.sway.push({
        img,
        shadow,
        shadowBaseAngle: shadow ? shadow.angle : 0,
        period: Phaser.Math.Between(t.minPeriodMs, t.maxPeriodMs),
        phase: Math.random() * Math.PI * 2,
        near: false,
        brushAt: -1e9,
      });
    }
  }

  /** 건물 오른쪽 땅에 부드러운 그림자 */
  addBuilding(b: BuildingDef) {
    const s = AMBIENCE.buildingShadow;
    if (!s.enabled) return;
    const key = `fx-bshadow-${b.id}`;
    const hh = b.visual.height * s.heightRatio;
    const pad = s.blurPx * 2;
    const w = Math.ceil(s.reach + pad * 2);
    const h = Math.ceil(hh + s.reach * 0.35 + pad * 2);
    if (!this.scene.textures.exists(key)) {
      const tex = this.scene.textures.createCanvas(key, w, h);
      if (!tex) return;
      const ctx = tex.context;
      ctx.filter = `blur(${s.blurPx}px)`;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      // 건물 오른쪽 모서리(왼쪽 위 = 지붕 뒤쪽, 왼쪽 아래 = 바닥)에서 오른쪽 아래로 눕는 평행사변형
      ctx.moveTo(pad, pad);
      ctx.lineTo(pad + s.reach, pad + s.reach * 0.5);
      ctx.lineTo(pad + s.reach, pad + hh + s.reach * 0.35);
      ctx.lineTo(pad, pad + hh);
      ctx.closePath();
      ctx.fill();
      tex.refresh();
    }
    const right = b.anchor.x + b.visual.width / 2;
    this.scene.add
      .image(right - pad - 4, b.anchor.y - hh - pad, key)
      .setOrigin(0, 0)
      .setAlpha(s.alpha)
      .setDepth(this.shadowDepth);
  }

  /** 맵 위를 천천히 흐르는 구름 그림자 */
  addClouds() {
    const c = AMBIENCE.cloudShadows;
    if (!c.enabled || !this.motion) return;
    if (!this.scene.textures.exists(CLOUD_KEY)) {
      const n = 256;
      const tex = this.scene.textures.createCanvas(CLOUD_KEY, n, n * 0.6);
      if (!tex) return;
      const ctx = tex.context;
      // 둥근 덩어리 몇 개를 겹친 부드러운 구름 모양
      const blobs = [
        [0.5, 0.5, 0.32],
        [0.3, 0.55, 0.22],
        [0.7, 0.52, 0.24],
        [0.42, 0.38, 0.2],
        [0.6, 0.4, 0.18],
      ];
      for (const [bx, by, br] of blobs) {
        const g = ctx.createRadialGradient(bx * n, by * n * 0.6, 0, bx * n, by * n * 0.6, br * n);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, n, n * 0.6);
      }
      tex.refresh();
    }
    for (let i = 0; i < c.count; i++) {
      const w = Phaser.Math.Between(c.minWidth, c.maxWidth);
      const img = this.scene.add
        .image(Math.random() * this.map.width, Math.random() * this.map.height, CLOUD_KEY)
        .setDisplaySize(w, w * 0.6)
        .setTint(c.color)
        .setAlpha(c.alpha)
        .setDepth(this.cloudDepth);
      this.clouds.push({ img, w });
    }
  }

  /** 화면 위쪽 먼 곳 안개 (화면에 고정, 매 프레임 카메라 위치에 맞춘다) */
  addDistanceHaze(depth: number) {
    const h = AMBIENCE.distanceHaze;
    if (!h.enabled) return;
    if (!this.scene.textures.exists(HAZE_KEY)) {
      const tex = this.scene.textures.createCanvas(HAZE_KEY, 4, 256);
      if (!tex) return;
      const g = tex.context.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, h.color);
      g.addColorStop(1, `${h.color}00`);
      tex.context.fillStyle = g;
      tex.context.fillRect(0, 0, 4, 256);
      tex.refresh();
    }
    this.haze = this.scene.add.image(0, 0, HAZE_KEY).setOrigin(0, 0).setAlpha(h.alpha).setDepth(depth);
  }

  update(time: number, delta: number, player: { x: number; y: number }) {
    if (this.haze) {
      const v = this.scene.cameras.main.worldView;
      this.haze.setPosition(v.x, v.y).setDisplaySize(v.width, v.height * AMBIENCE.distanceHaze.heightRatio);
    }
    const t = AMBIENCE.treeSway;
    for (const s of this.sway) {
      const near = Phaser.Math.Distance.Between(player.x, player.y, s.img.x, s.img.y) < t.brushRadius;
      if (near && !s.near) s.brushAt = time;
      s.near = near;
      const since = time - s.brushAt;
      const brush = since < 1200 ? t.brushAngleDeg * Math.exp(-since / 350) * Math.sin(since / 55) : 0;
      const a = t.angleDeg * Math.sin((time / s.period) * Math.PI * 2 + s.phase) + brush;
      s.img.setAngle(a);
      // 그림자도 같은 방향으로 살짝 흔들린다
      if (s.shadow) s.shadow.setAngle(s.shadowBaseAngle + a * 0.6);
    }
    const c = AMBIENCE.cloudShadows;
    const dt = delta / 1000;
    for (const cl of this.clouds) {
      cl.img.x += c.speedX * dt;
      cl.img.y += c.speedY * dt;
      if (cl.img.x - cl.w / 2 > this.map.width) cl.img.x = -cl.w / 2;
      if (cl.img.y - cl.w * 0.3 > this.map.height) cl.img.y = -cl.w * 0.3;
    }
  }
}
