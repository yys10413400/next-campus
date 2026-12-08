import Phaser from 'phaser';

/**
 * 바닥 원근 (사다리꼴): 먼 곳(화면 위)은 좁고, 가까운 곳(화면 아래)은 넓게.
 *
 * 3D 엔진 없이 하는 방법 — docs/DECISIONS.md D16:
 * 1) 바닥 카메라: 바닥(타일·연석·바닥 그림자)만 조금 넓게 찍은 뒤, 화면 필터(셰이더)로 사다리꼴로 휜다.
 * 2) 주 카메라: 건물·소품·캐릭터는 휘지 않고 똑바로 선 채로, 같은 원근 공식으로 위치·크기만 바꿔 그린다.
 *    (그리기 직전에 바꾸고 그린 뒤 원래 좌표로 되돌린다 → 충돌·이동 계산은 원래 좌표 그대로)
 *
 * 원근 공식 (화면 가운데 기준, 보이는 범위를 -0.5~0.5 로 정규화한 u, v):
 *   s = 1 + k·v          (깊이에 따른 크기 배율. 위쪽 v<0 → 작게)
 *   u' = u·s,  v' = v + k·v²/2
 * 셰이더는 이 식의 역변환으로 바닥 텍스처를 읽는다.
 */

const NODE = 'FilterGroundPerspective';

const FRAG = [
  '#pragma phaserTemplate(shaderName)',
  'precision mediump float;',
  'uniform sampler2D uMainSampler;',
  'uniform float uK;',
  'uniform float uM;',
  'uniform float uFlip;',
  'varying vec2 outTexCoord;',
  '#pragma phaserTemplate(fragmentHeader)',
  'void main()',
  '{',
  '    vec2 q = outTexCoord - 0.5;',
  '    float vp = q.y * uFlip;',
  '    float v = vp;',
  '    if (abs(uK) > 0.0001) { v = (-1.0 + sqrt(max(0.0, 1.0 + 2.0 * uK * vp))) / uK; }',
  '    float s = 1.0 + uK * v;',
  '    vec2 t = vec2(q.x / s, v * uFlip) / uM + 0.5;',
  '    gl_FragColor = boundedSampler(uMainSampler, t);',
  '}',
].join('\n');

class GroundPerspectiveController extends Phaser.Filters.Controller {
  k = 0;
  margin = 1;
  /** WebGL 텍스처 좌표는 아래쪽이 0 이라 화면 아래 방향은 -1 */
  flip = -1;
  constructor(camera: Phaser.Cameras.Scene2D.Camera) {
    super(camera, NODE);
  }
}

class GroundPerspectiveNode extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader {
  constructor(manager: Phaser.Renderer.WebGL.RenderNodes.RenderNodeManager) {
    super(NODE, manager, undefined, FRAG);
  }
  setupUniforms(controller: Phaser.Filters.Controller) {
    const c = controller as GroundPerspectiveController;
    const pm = this.programManager;
    pm.setUniform('uK', c.k);
    pm.setUniform('uM', c.margin);
    pm.setUniform('uFlip', c.flip);
  }
}

/** 원근 배율 k 에서 바닥 카메라가 더 넓게 찍어야 하는 배율 */
export function perspectiveMargin(k: number) {
  if (k <= 0) return 1;
  const vTop = (-1 + Math.sqrt(1 - k)) / k; // 화면 맨 위(v' = -0.5)에 해당하는 v
  const sMin = 1 + k * vTop;
  return Math.max(1 / sMin, 2 * Math.abs(vTop)) * 1.03;
}

interface Saved {
  obj: Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;
  x: number;
  y: number;
  sx: number;
  sy: number;
}

type Projectable = Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Depth;

/** 이 게임 오브젝트를 원근에 맞출 때 기준이 되는 땅 위 점 (기본: 자기 위치). 이름표·간판은 건물/NPC 의 기준점 */
export const PROJ_ANCHOR = 'projAnchor';

export class GroundPerspective {
  readonly active: boolean;
  private groundCam: Phaser.Cameras.Scene2D.Camera | null = null;
  private ctl: GroundPerspectiveController | null = null;
  private saved: Saved[] = [];
  private margin = 1;
  /** 바닥 오브젝트의 월드 범위 캐시 (대부분 움직이지 않으므로 위치·각도가 바뀔 때만 다시 계산) */
  private boundsCache = new WeakMap<object, { x: number; y: number; angle: number; sx: number; sy: number; r: Phaser.Geom.Rectangle | null }>();
  private view = new Phaser.Geom.Rectangle();

  /**
   * @param isGround 바닥에 속한 오브젝트(휘어지는 바닥 카메라가 그림)인지
   * @param isProjected 원근 위치·크기를 적용할 세워진 오브젝트인지 (나머지: 구름·안개처럼 화면 효과)
   */
  constructor(
    private scene: Phaser.Scene,
    private k: number,
    private isGround: (o: Projectable) => boolean,
    private isProjected: (o: Projectable) => boolean,
    groundBackground: string,
  ) {
    const renderer = scene.sys.renderer;
    this.active = k > 0 && renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer;
    if (!this.active) return;
    const wr = renderer as Phaser.Renderer.WebGL.WebGLRenderer;
    // 렌더러에 셰이더 노드 등록 (한 번만)
    const rn = wr.renderNodes as unknown as { _nodeConstructors?: Record<string, unknown>; addNodeConstructor: (n: string, c: unknown) => void };
    if (!rn._nodeConstructors?.[NODE]) {
      try {
        rn.addNodeConstructor(NODE, GroundPerspectiveNode);
      } catch {
        /* 이미 등록됨 */
      }
    }
    this.margin = perspectiveMargin(k);
    const main = scene.cameras.main;
    const gc = scene.cameras.add(0, 0, main.width, main.height, false, 'ground');
    gc.setBackgroundColor(groundBackground);
    // 바닥 카메라가 먼저 그려지도록 맨 앞으로
    const list = scene.cameras.cameras;
    list.splice(list.indexOf(gc), 1);
    list.unshift(gc);
    main.transparent = true;
    main.setBackgroundColor('rgba(0,0,0,0)');
    const ctl = new GroundPerspectiveController(gc);
    ctl.k = k;
    ctl.margin = this.margin;
    gc.filters.internal.add(ctl);
    this.groundCam = gc;
    this.ctl = ctl;

    scene.events.on(Phaser.Scenes.Events.PRE_RENDER, this.project, this);
    scene.events.on(Phaser.Scenes.Events.RENDER, this.restore, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.PRE_RENDER, this.project, this);
      scene.events.off(Phaser.Scenes.Events.RENDER, this.restore, this);
    });
  }

  /** 셰이더의 위아래 방향 (그래픽 카드 텍스처 좌표가 뒤집혀 있으면 -1) */
  setFlip(f: number) {
    if (this.ctl) this.ctl.flip = f;
  }

  /** 주 카메라 크기·위치에 바닥 카메라를 맞춘다 (매 프레임) */
  private syncCamera() {
    const gc = this.groundCam;
    if (!gc) return;
    const main = this.scene.cameras.main;
    if (gc.width !== main.width || gc.height !== main.height) gc.setSize(main.width, main.height);
    gc.setZoom(main.zoom / this.margin);
    gc.setScroll(main.scrollX, main.scrollY);
  }

  /** 월드 좌표 → 원근 적용 좌표와 크기 배율 */
  projectPoint(x: number, y: number) {
    const cam = this.scene.cameras.main;
    const W = cam.width / cam.zoom;
    const H = cam.height / cam.zoom;
    const cx = cam.scrollX + cam.width / 2;
    const cy = cam.scrollY + cam.height / 2;
    const u = (x - cx) / W;
    const v = (y - cy) / H;
    const s = 1 + this.k * v;
    return { x: cx + u * s * W, y: cy + (v + (this.k * v * v) / 2) * H, s };
  }

  private project() {
    if (!this.groundCam) return;
    this.syncCamera();
    const main = this.scene.cameras.main;
    const gid = this.groundCam.id;
    const mid = main.id;
    // 바닥 카메라가 찍는 범위 (+ 여유). 이 밖의 바닥 조각은 그리지 않는다 — 바닥 조각이 수백 개라
    // 전부 그리면 한 장면에 10ms 가까이 걸린다 (저사양에서 끊김의 주원인).
    const gv = this.groundCam.worldView;
    const pad = Math.max(gv.width, gv.height) * 0.12;
    this.view.setTo(gv.x - pad, gv.y - pad, gv.width + pad * 2, gv.height + pad * 2);
    this.saved.length = 0;
    for (const child of this.scene.children.list) {
      const o = child as Projectable;
      if (this.isGround(o)) {
        // 주 카메라는 바닥을 그리지 않음. 화면 밖 바닥은 두 카메라 모두 그리지 않음
        o.cameraFilter = this.groundInView(o) ? mid : mid | gid;
        continue;
      }
      o.cameraFilter = gid; // 바닥 카메라는 세워진 것을 그리지 않음
      if (!this.isProjected(o) || o.x === undefined) continue;
      const a = (o.getData?.(PROJ_ANCHOR) as { x: number; y: number } | undefined) ?? { x: o.x, y: o.y };
      const p = this.projectPoint(a.x, a.y);
      this.saved.push({ obj: o, x: o.x, y: o.y, sx: o.scaleX, sy: o.scaleY });
      o.x = p.x + (o.x - a.x) * p.s;
      o.y = p.y + (o.y - a.y) * p.s;
      o.scaleX *= p.s;
      o.scaleY *= p.s;
    }
  }

  /** 바닥 오브젝트가 바닥 카메라 범위에 걸치는지. 범위를 모르는 것(그래픽 묶음 등)은 늘 그린다 */
  private groundInView(o: Projectable): boolean {
    const t = o as Projectable & { angle?: number; getBounds?: (out?: Phaser.Geom.Rectangle) => Phaser.Geom.Rectangle; type?: string };
    if (typeof t.getBounds !== 'function' || t.type === 'Graphics') return true;
    let c = this.boundsCache.get(o);
    const angle = t.angle ?? 0;
    if (!c || c.x !== o.x || c.y !== o.y || c.angle !== angle || c.sx !== o.scaleX || c.sy !== o.scaleY) {
      let r: Phaser.Geom.Rectangle | null = null;
      try {
        r = t.getBounds(new Phaser.Geom.Rectangle());
      } catch {
        r = null;
      }
      c = { x: o.x, y: o.y, angle, sx: o.scaleX, sy: o.scaleY, r };
      this.boundsCache.set(o, c);
    }
    if (!c.r) return true;
    return Phaser.Geom.Rectangle.Overlaps(this.view, c.r);
  }

  private restore() {
    for (const s of this.saved) {
      s.obj.x = s.x;
      s.obj.y = s.y;
      s.obj.scaleX = s.sx;
      s.obj.scaleY = s.sy;
    }
    this.saved.length = 0;
  }
}
