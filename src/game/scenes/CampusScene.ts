import Phaser from 'phaser';
import { BUILDINGS } from '../../config/buildings';
import { AVATARS, getAvatar } from '../../config/characters';
import { GAME_CONFIG } from '../../config/game';
import { CAMPUS_MAP } from '../../config/map';
import { NPC_SPRITE } from '../../config/npcs';
import { bus, touchInput, type InteractTarget } from '../../core/events';
import type { AvatarDef, Direction, ObstacleDef, Rect, Vec2 } from '../../core/types';
import { ensurePlaceholderTextures } from '../placeholders';
import { PROP_ART, type PropArt } from '../../config/props';
import { Ambience } from '../systems/ambience';
import { GroundPerspective, PROJ_ANCHOR } from '../systems/perspective';
import { animKey, registerCharacterAnims } from '../systems/characterAnims';
import { canUseTiledGround, drawTiledGround } from '../systems/groundRenderer';
import { resolveMovement } from '../systems/movement';

export interface CampusSceneData {
  avatarId: string;
  start: Vec2 | null;
}

interface Interactable {
  target: InteractTarget;
  point: Vec2;
  radius: number;
}

/** 깊이(앞뒤) 규칙: 땅 < 그림자/바닥표시 < [발 y좌표 순서의 모든 세워진 물체] */
const DEPTH_GROUND = -100000;
const DEPTH_GROUND_DECAL = -90000;
/** 길게 누운 그림자: 바닥 위, 발밑 그림자보다 아래 */
const DEPTH_CAST_SHADOW = -95000;
/** 구름 그림자: 모든 건물·캐릭터 위 */
const DEPTH_CLOUD = 900000;
/** 이보다 깊이가 작으면 바닥(원근으로 휘는 바닥 카메라가 그림) */
const DEPTH_FLAT_LIMIT = -50000;
/** 이 이상은 화면 효과(구름·안개): 원근 위치 보정 안 함 */
const DEPTH_SCREEN_FX = 800000;

export class CampusScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private avatar!: AvatarDef;
  private facing: Direction = 'down';
  private keys!: Record<'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT', Phaser.Input.Keyboard.Key>;
  private interactKeys: Phaser.Input.Keyboard.Key[] = [];
  private locked = false;
  private interactables: Interactable[] = [];
  private ambience!: Ambience;
  /** 바닥 원근 (디버그·캡처 도구에서도 읽는다) */
  perspective: GroundPerspective | null = null;
  /** 캐릭터 발이 화면 cameraTargetScreenY 에 오도록 카메라 중심을 위로 올리는 양 (월드 px) */
  private followOffsetY = 0;
  private currentTarget: InteractTarget | null = null;
  private highlight!: Phaser.GameObjects.Ellipse;
  private lastSentPos = { x: 0, y: 0 };
  private posTimer = 0;
  private unsubscribers: (() => void)[] = [];
  private initData: CampusSceneData = { avatarId: AVATARS[0].id, start: null };

  constructor() {
    super('campus');
  }

  init(data: CampusSceneData) {
    this.initData = data;
  }

  preload() {
    // 최종 리소스 경로가 설정된 것만 불러온다. 실패하면 임시 도형으로 대체.
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.warn(`[NEXT CAMPUS] 리소스를 불러오지 못해 임시 도형을 씁니다: ${file.key} (${file.src})`);
    });
    if (CAMPUS_MAP.background.src) this.load.image(CAMPUS_MAP.background.textureKey, CAMPUS_MAP.background.src);
    for (const s of Object.values(CAMPUS_MAP.groundStyle.surfaces)) if (s.src) this.load.image(s.textureKey, s.src);
    for (const b of BUILDINGS) if (b.visual.src) this.load.image(b.visual.textureKey, b.visual.src);
    for (const p of Object.values(PROP_ART)) if (p.src) this.load.image(p.textureKey, p.src);
    for (const d of CAMPUS_MAP.decals) this.load.image(d.textureKey, d.src);
    for (const s of [...AVATARS.map((a) => a.sprite), NPC_SPRITE.sprite]) {
      if (s.src) this.load.spritesheet(s.textureKey, s.src, { frameWidth: s.frameWidth, frameHeight: s.frameHeight });
    }
  }

  create() {
    // 바닥: 맵 한 장 이미지 > 재질 타일 > 임시 바닥 순으로 쓴다
    const useTiles = !this.textures.exists(CAMPUS_MAP.background.textureKey) && canUseTiledGround(this, CAMPUS_MAP);
    // 외관 그림을 실제로 불러온 건물 (임시 도형으로 채우기 전에 확인)
    const hasArt = new Set(BUILDINGS.filter((b) => this.textures.exists(b.visual.textureKey)).map((b) => b.id));
    ensurePlaceholderTextures(this, !useTiles);
    for (const a of AVATARS) registerCharacterAnims(this, a.sprite);
    registerCharacterAnims(this, NPC_SPRITE.sprite);

    const map = CAMPUS_MAP;

    // 땅. 맵 이미지·임시 배경은 이미지 크기와 상관없이 맵 크기에 맞춘다.
    if (useTiles) {
      drawTiledGround(this, map, map.buildingIds.map((id) => BUILDINGS.find((b) => b.id === id)).filter((b) => !!b), DEPTH_GROUND);
    } else {
      this.add.image(0, 0, map.background.textureKey).setOrigin(0, 0).setDisplaySize(map.width, map.height).setDepth(DEPTH_GROUND);
    }
    // 바닥 재질·연석보다 위, 그림자보다 아래
    for (const d of map.decals) {
      if (this.textures.exists(d.textureKey)) this.add.image(d.x, d.y, d.textureKey).setOrigin(0, 0).setDisplaySize(d.width, d.height).setDepth(DEPTH_CAST_SHADOW - 1);
    }

    this.ambience = new Ambience(this, map, DEPTH_CAST_SHADOW, DEPTH_CLOUD);

    const blockers: Phaser.GameObjects.Zone[] = [];
    const addBlocker = (anchor: Vec2, r: Rect) => {
      const z = this.add.zone(anchor.x + r.x + r.width / 2, anchor.y + r.y + r.height / 2, r.width, r.height);
      this.physics.add.existing(z, true);
      blockers.push(z);
    };

    // 건물
    for (const id of map.buildingIds) {
      const b = BUILDINGS.find((x) => x.id === id);
      if (!b) continue;
      this.add
        .ellipse(b.anchor.x + 8, b.anchor.y - 4, b.visual.width * 0.96, 34, 0x1b2a38, 0.16)
        .setDepth(DEPTH_GROUND_DECAL);
      this.add
        .image(b.anchor.x, b.anchor.y, b.visual.textureKey)
        .setOrigin(0.5, 1)
        .setDisplaySize(b.visual.width, b.visual.height)
        .setDepth(b.anchor.y);
      const font = 'Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif';
      if (b.sign && hasArt.has(b.id)) {
        // 외관 그림의 빈 간판 위에 이름을 쓴다
        const label = this.add
          .text(b.anchor.x + b.sign.x, b.anchor.y + b.sign.y, b.name, {
            fontFamily: font,
            fontSize: `${b.sign.fontSize}px`,
            resolution: this.renderScale,
            fontStyle: 'bold',
            color: b.sign.color,
          })
          .setOrigin(0.5, 0.5)
          .setDepth(b.anchor.y + 1);
        if (label.width > b.sign.maxWidth) label.setScale(b.sign.maxWidth / label.width);
        label.setData(PROJ_ANCHOR, b.anchor);
      } else {
        this.add
          .text(b.anchor.x, b.anchor.y - b.visual.height - 6, b.name, {
            fontFamily: font,
            fontSize: '20px',
            resolution: this.renderScale,
            fontStyle: 'bold',
            color: '#ffffff',
            backgroundColor: '#17324d',
            padding: { x: 10, y: 5 },
          })
          .setOrigin(0.5, 1)
          .setDepth(b.anchor.y + 1)
          .setData(PROJ_ANCHOR, b.anchor);
      }
      addBlocker(b.anchor, b.collision);
      if (hasArt.has(b.id)) this.ambience.addBuilding(b);
      const ep = { x: b.anchor.x + b.entrance.x, y: b.anchor.y + b.entrance.y };
      this.add.rectangle(ep.x, ep.y + 8, 64, 14, 0x17324d, 0.25).setDepth(DEPTH_GROUND_DECAL);
      this.interactables.push({ target: { kind: 'building', id: b.id, label: b.name }, point: ep, radius: b.entrance.radius });
    }

    // 소품·장애물
    for (const o of map.obstacles) this.placeObstacle(o, addBlocker);
    this.ambience.addClouds();
    this.ambience.addDistanceHaze(DEPTH_CLOUD + 1);

    // NPC
    for (const npc of map.npcs) {
      this.add.ellipse(npc.anchor.x, npc.anchor.y, 30, 10, 0x1b2a38, 0.22).setDepth(DEPTH_GROUND_DECAL);
      this.add
        .sprite(npc.anchor.x, npc.anchor.y, NPC_SPRITE.sprite.textureKey)
        .setOrigin(0.5, 1)
        .setScale(NPC_SPRITE.sprite.displayScale)
        .setDepth(npc.anchor.y)
        .play(animKey(NPC_SPRITE.sprite.textureKey, 'idle', 'down'));
      this.add
        .text(npc.anchor.x, npc.anchor.y - NPC_SPRITE.sprite.frameHeight * NPC_SPRITE.sprite.displayScale - 4, npc.name, {
          fontFamily: 'Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif',
          fontSize: '14px',
          resolution: this.renderScale,
          color: '#17324d',
          backgroundColor: '#ffffffdd',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5, 1)
        .setDepth(npc.anchor.y + 1)
        .setData(PROJ_ANCHOR, npc.anchor);
      const fb = NPC_SPRITE.sprite.footBody;
      addBlocker(npc.anchor, { x: -fb.width / 2, y: -fb.height, width: fb.width, height: fb.height });
      this.interactables.push({ target: { kind: 'npc', id: npc.id, label: npc.name }, point: npc.anchor, radius: 64 });
    }

    // 상호작용 대상 강조 표시
    this.highlight = this.add.ellipse(0, 0, 96, 30).setStrokeStyle(3, 0x2aa198, 0.9).setDepth(DEPTH_GROUND_DECAL + 1).setVisible(false);
    this.tweens.add({ targets: this.highlight, scale: 1.12, alpha: 0.55, yoyo: true, repeat: -1, duration: 700 });

    // 플레이어
    this.avatar = getAvatar(this.initData.avatarId);
    const start = this.validStart(this.initData.start) ?? map.spawn;
    this.playerShadow = this.add.ellipse(start.x, start.y, 30, 10, 0x1b2a38, 0.25).setDepth(DEPTH_GROUND_DECAL);
    this.player = this.physics.add.sprite(start.x, start.y, this.avatar.sprite.textureKey).setOrigin(0.5, 1);
    this.applyAvatar(this.avatar);

    this.physics.world.setBounds(map.walkPadding, map.walkPadding, map.width - map.walkPadding * 2, map.height - map.walkPadding * 2);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, blockers);

    // 카메라
    const cam = this.cameras.main;
    cam.setBounds(0, 0, map.width, map.height);
    cam.setBackgroundColor('#9cc78a');
    // 따라가기는 update 에서 직접 한다 (원근 그리기가 캐릭터 좌표를 잠시 바꾸므로 Phaser 자동 따라가기를 쓰지 않음)
    this.applyZoom();
    this.perspective = new GroundPerspective(
      this,
      GAME_CONFIG.groundPerspective,
      (o) => o.depth !== undefined && o.depth < DEPTH_FLAT_LIMIT,
      (o) => o.depth !== undefined && o.depth < DEPTH_SCREEN_FX,
      '#9cc78a',
    );
    this.snapCamera();
    const onRescale = () => this.applyZoom();
    this.scale.on('resize', onRescale);
    this.registry.events.on('changedata-renderScale', onRescale);
    this.unsubscribers.push(
      () => this.scale.off('resize', onRescale),
      () => this.registry.events.off('changedata-renderScale', onRescale),
    );

    // 키보드 (스페이스·엔터는 HTML 버튼을 막지 않도록 capture 하지 않음)
    const kb = this.input.keyboard!;
    this.keys = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT') as typeof this.keys;
    this.interactKeys = GAME_CONFIG.interactKeys.map((k) => kb.addKey(k, false));

    // UI 이벤트
    this.unsubscribers.push(
      bus.on('input:lock', (v) => {
        this.locked = v;
        if (v) this.stopPlayer();
      }),
      bus.on('building:exit', ({ buildingId }) => {
        const b = BUILDINGS.find((x) => x.id === buildingId);
        if (!b) return;
        this.player.setPosition(b.anchor.x + b.exitPoint.x, b.anchor.y + b.exitPoint.y);
        this.facing = 'down';
        this.stopPlayer();
        this.snapCamera();
      }),
      bus.on('avatar:change', ({ avatarId }) => this.applyAvatar(getAvatar(avatarId))),
      // 건물 안에서는 캠퍼스가 보이지 않으므로 게임 루프를 재운다 (미션 화면이 버벅이지 않게)
      bus.on('game:pause', (v) => (v ? this.game.loop.sleep() : this.game.loop.wake())),
    );
    const cleanup = () => {
      this.unsubscribers.forEach((u) => u());
      this.unsubscribers = [];
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup);

    this.lastSentPos = { x: this.player.x, y: this.player.y };
    bus.emit('game:ready');
  }

  private placeObstacle(o: ObstacleDef, addBlocker: (a: Vec2, r: Rect) => void) {
    const shadow = (w: number) => this.add.ellipse(o.anchor.x, o.anchor.y, w, 12, 0x1b2a38, 0.18).setDepth(DEPTH_GROUND_DECAL);
    const put = (art: (typeof PROP_ART)[keyof typeof PROP_ART]) => {
      if (art.shadowWidth > 0) shadow(art.shadowWidth);
      const img = this.add.image(o.anchor.x, o.anchor.y, art.textureKey).setOrigin(0.5, 1).setDisplaySize(art.width, art.height).setDepth(o.anchor.y);
      this.ambience.addProp(o.kind, img);
    };
    if (o.kind !== 'block') {
      const art: PropArt = PROP_ART[o.kind];
      put(art);
      // 그림 속 빈 간판에 고정 글자 (정문 등)
      if (art.sign) {
        this.add
          .text(o.anchor.x, o.anchor.y - art.height + art.sign.y, art.sign.text, {
            fontFamily: 'Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif',
            fontSize: `${art.sign.fontSize}px`,
            resolution: this.renderScale,
            fontStyle: 'bold',
            color: art.sign.color,
            align: 'center',
            wordWrap: { width: art.sign.maxWidth },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(o.anchor.y + 1)
          .setData(PROJ_ANCHOR, o.anchor);
      }
    }
    switch (o.kind) {
      case 'screen': {
        const h = PROP_ART.screen.height;
        const messages = ['NEXT CAMPUS', '오늘도 새로운 걸 만들어 봐요', '건물 입구에서 E 키 또는 들어가기 버튼', '캠퍼스 v0.1 프로토타입'];
        const t = this.add
          .text(o.anchor.x, o.anchor.y - h + (PROP_ART.screen.textCenterY ?? 70), messages[0], {
            fontFamily: 'Pretendard, "Noto Sans KR", "Malgun Gothic", sans-serif',
            fontSize: '22px',
            resolution: this.renderScale,
            fontStyle: 'bold',
            color: '#e8fbf8',
            align: 'center',
            wordWrap: { width: 260 },
          })
          .setOrigin(0.5, 0.5)
          .setDepth(o.anchor.y + 1)
          .setData(PROJ_ANCHOR, o.anchor);
        let i = 0;
        this.time.addEvent({
          delay: 4000,
          loop: true,
          callback: () => {
            i = (i + 1) % messages.length;
            t.setText(messages[i]);
          },
        });
        break;
      }
      default:
        break;
    }
    addBlocker(o.anchor, o.collision);
  }

  private applyAvatar(a: AvatarDef) {
    this.avatar = a;
    const s = a.sprite;
    this.player.setTexture(s.textureKey);
    this.player.setScale(s.displayScale);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const bw = s.footBody.width / s.displayScale;
    const bh = s.footBody.height / s.displayScale;
    body.setSize(bw, bh, false);
    body.setOffset((s.frameWidth - bw) / 2, s.frameHeight - bh);
    this.player.play(animKey(s.textureKey, 'idle', this.facing), true);
  }

  private validStart(p: Vec2 | null): Vec2 | null {
    if (!p) return null;
    const m = CAMPUS_MAP;
    if (p.x < m.walkPadding || p.y < m.walkPadding || p.x > m.width - m.walkPadding || p.y > m.height - m.walkPadding) return null;
    return p;
  }

  /** 캔버스 해상도 배율 (고해상도 화면에서 1보다 큼). createGame 이 registry 에 넣는다. */
  private get renderScale(): number {
    return (this.registry.get('renderScale') as number | undefined) ?? 1;
  }

  /**
   * 카메라 배율 = (화면 CSS 폭 ÷ 보이는 월드 폭, 최소·최대 제한) × 해상도 배율.
   * 캐릭터 발이 화면 cameraTargetScreenY 높이에 오도록 따라가기 위치를 조정한다.
   */
  private applyZoom() {
    const rs = this.renderScale;
    const cssWidth = this.scale.width / rs;
    const base = Phaser.Math.Clamp(cssWidth / GAME_CONFIG.cameraViewWidth, GAME_CONFIG.cameraZoomMin, GAME_CONFIG.cameraZoomMax);
    const cam = this.cameras.main;
    cam.setZoom(base * rs);
    const viewHeight = this.scale.height / cam.zoom;
    this.followOffsetY = (GAME_CONFIG.cameraTargetScreenY - 0.5) * viewHeight;
  }

  /** 카메라 중심을 캐릭터(발 위치를 화면 cameraTargetScreenY 에) 쪽으로 lerp 만큼 옮긴다. 맵 밖은 보이지 않게 제한 */
  private followCamera(lerp: number) {
    const cam = this.cameras.main;
    const tx = this.player.x - cam.width / 2;
    const ty = this.player.y - this.followOffsetY - cam.height / 2;
    cam.setScroll(cam.clampX(cam.scrollX + (tx - cam.scrollX) * lerp), cam.clampY(cam.scrollY + (ty - cam.scrollY) * lerp));
  }

  /** 즉시 캐릭터 위치로 카메라를 옮긴다 (따라가기 위치 보정 포함) */
  private snapCamera() {
    this.followCamera(1);
  }

  private stopPlayer() {
    this.player.setVelocity(0, 0);
    this.player.play(animKey(this.avatar.sprite.textureKey, 'idle', this.facing), true);
  }

  update(time: number, delta: number) {
    if (!this.player) return;
    this.ambience.update(time, delta, this.player);
    let ix = 0;
    let iy = 0;
    if (!this.locked) {
      const k = this.keys;
      ix = (k.LEFT.isDown || k.A.isDown ? -1 : 0) + (k.RIGHT.isDown || k.D.isDown ? 1 : 0);
      iy = (k.UP.isDown || k.W.isDown ? -1 : 0) + (k.DOWN.isDown || k.S.isDown ? 1 : 0);
      if (ix === 0 && iy === 0 && touchInput.active) {
        const mag = Math.hypot(touchInput.x, touchInput.y);
        if (mag > GAME_CONFIG.joystickDeadZone) {
          ix = touchInput.x;
          iy = touchInput.y;
        }
      }
    }

    const m = resolveMovement(ix, iy, GAME_CONFIG.playerSpeed, this.facing);
    this.player.setVelocity(m.vx, m.vy * GAME_CONFIG.verticalSpeedScale);
    this.facing = m.dir;
    const key = animKey(this.avatar.sprite.textureKey, m.moving ? 'walk' : 'idle', this.facing);
    if (this.player.anims.currentAnim?.key !== key) this.player.play(key, true);

    // 발 위치 기준 앞뒤 정렬
    this.player.setDepth(this.player.y);
    this.playerShadow.setPosition(this.player.x, this.player.y - 1);
    this.followCamera(GAME_CONFIG.cameraLerp);

    this.updateInteraction();

    if (!this.locked && this.currentTarget && this.interactKeys.some((k) => Phaser.Input.Keyboard.JustDown(k))) {
      bus.emit('interact:key', this.currentTarget);
    }

    this.posTimer += delta;
    if (this.posTimer > 1500) {
      this.posTimer = 0;
      if (Math.abs(this.player.x - this.lastSentPos.x) + Math.abs(this.player.y - this.lastSentPos.y) > 4) {
        this.lastSentPos = { x: this.player.x, y: this.player.y };
        bus.emit('player:position', this.lastSentPos);
      }
    }
  }

  private updateInteraction() {
    let best: Interactable | null = null;
    let bestD = Infinity;
    for (const it of this.interactables) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.point.x, it.point.y);
      if (d <= it.radius && d < bestD) {
        best = it;
        bestD = d;
      }
    }
    const next = best?.target ?? null;
    if (next?.id !== this.currentTarget?.id || next?.kind !== this.currentTarget?.kind) {
      this.currentTarget = next;
      bus.emit('interact:target', next);
      if (best) {
        this.highlight.setPosition(best.point.x, best.point.y + 6).setVisible(true);
      } else {
        this.highlight.setVisible(false);
      }
    }
  }
}
