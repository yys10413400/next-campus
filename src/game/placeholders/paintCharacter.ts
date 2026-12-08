import type { CharacterSpriteSpec, Direction } from '../../core/types';

/**
 * 임시 캐릭터 스프라이트시트를 캔버스에 그린다. (최종 이미지가 없을 때만 사용)
 * Phaser 와 React(아바타 미리보기) 양쪽에서 같은 함수를 쓴다.
 * 시트 배치는 config/characters.ts 의 규격을 그대로 따른다.
 */

export interface CharacterColors {
  top: string;
  bottom: string;
  hair: string;
}

const SKIN = '#f1c9a5';
const SHOE = '#1b2230';
const DIRS: Direction[] = ['down', 'left', 'right', 'up'];

export function sheetSize(spec: CharacterSpriteSpec) {
  const cols = Math.max(
    spec.animations.idle.startColumn + spec.animations.idle.frames,
    spec.animations.walk.startColumn + spec.animations.walk.frames,
  );
  return { cols, rows: 4, width: cols * spec.frameWidth, height: 4 * spec.frameHeight };
}

export function paintCharacterSheet(ctx: CanvasRenderingContext2D, spec: CharacterSpriteSpec, colors: CharacterColors) {
  const { idle, walk } = spec.animations;
  for (const dir of DIRS) {
    const row = spec.rows[dir];
    for (let i = 0; i < idle.frames; i++) {
      paintFrame(ctx, spec, colors, dir, (idle.startColumn + i) * spec.frameWidth, row * spec.frameHeight, 0, i % 2);
    }
    for (let i = 0; i < walk.frames; i++) {
      const phase = [0, 1, 0, -1][i % 4];
      paintFrame(ctx, spec, colors, dir, (walk.startColumn + i) * spec.frameWidth, row * spec.frameHeight, phase, phase === 0 ? 0 : 1);
    }
  }
}

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, c: string) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/**
 * 한 프레임: 약 4.5등신. 프레임 크기에 비례해서 그리므로 frameWidth/Height 를 바꿔도 깨지지 않는다.
 * phase: 걷기 다리 위치(-1,0,1), bob: 몸 위아래 흔들림 픽셀
 */
function paintFrame(
  ctx: CanvasRenderingContext2D,
  spec: CharacterSpriteSpec,
  c: CharacterColors,
  dir: Direction,
  ox: number,
  oy: number,
  phase: number,
  bob: number,
) {
  const fw = spec.frameWidth;
  const fh = spec.frameHeight;
  const u = fh / 80; // 기준 단위 (80px 높이 기준으로 설계)
  const cx = ox + fw / 2;
  const feet = oy + fh - 2 * u;
  const side = dir === 'left' || dir === 'right';
  const flip = dir === 'left' ? -1 : 1;

  // 다리
  const legTop = feet - 22 * u;
  const stride = phase * 3 * u;
  if (side) {
    rect(ctx, cx - 4 * u + stride * flip, legTop, 7 * u, 20 * u, c.bottom);
    rect(ctx, cx - 4 * u - stride * flip, legTop, 7 * u, 20 * u, shade(c.bottom, -18));
    rect(ctx, cx - 4 * u + stride * flip + flip * 1 * u, feet - 3 * u, 9 * u, 4 * u, SHOE);
  } else {
    rect(ctx, cx - 8 * u, legTop - Math.max(0, phase) * 2 * u, 7 * u, 21 * u + Math.max(0, phase) * 2 * u, c.bottom);
    rect(ctx, cx + 1 * u, legTop - Math.max(0, -phase) * 2 * u, 7 * u, 21 * u + Math.max(0, -phase) * 2 * u, c.bottom);
    rect(ctx, cx - 9 * u, feet - 3 * u - Math.max(0, phase) * 2 * u, 9 * u, 4 * u, SHOE);
    rect(ctx, cx + 0 * u, feet - 3 * u - Math.max(0, -phase) * 2 * u, 9 * u, 4 * u, SHOE);
  }

  const by = -bob * u; // 몸통 흔들림
  // 몸통 (재킷)
  const torsoTop = legTop - 24 * u + by;
  roundRect(ctx, cx - (side ? 8 : 11) * u, torsoTop, (side ? 16 : 22) * u, 26 * u, 4 * u, c.top);
  // 팔
  const armSwing = phase * 2 * u;
  if (side) {
    rect(ctx, cx - 3 * u - armSwing * flip, torsoTop + 3 * u, 6 * u, 18 * u, shade(c.top, -20));
  } else {
    rect(ctx, cx - 14 * u, torsoTop + 3 * u + armSwing, 4 * u, 17 * u, shade(c.top, -20));
    rect(ctx, cx + 10 * u, torsoTop + 3 * u - armSwing, 4 * u, 17 * u, shade(c.top, -20));
    rect(ctx, cx - 14 * u, torsoTop + 19 * u + armSwing, 4 * u, 3 * u, SKIN);
    rect(ctx, cx + 10 * u, torsoTop + 19 * u - armSwing, 4 * u, 3 * u, SKIN);
  }
  // 재킷 디테일 (지퍼 라인 / 후드)
  if (dir === 'down') rect(ctx, cx - 0.5 * u, torsoTop + 4 * u, 1 * u, 20 * u, shade(c.top, -35));
  if (dir === 'up') rect(ctx, cx - 7 * u, torsoTop, 14 * u, 5 * u, shade(c.top, -25));

  // 목 + 머리
  rect(ctx, cx - 3 * u, torsoTop - 3 * u, 6 * u, 4 * u, SKIN);
  const headR = 9 * u;
  const headCy = torsoTop - 3 * u - headR + 1 * u;
  ctx.fillStyle = SKIN;
  ctx.beginPath();
  ctx.ellipse(cx, headCy, headR, headR * 1.05, 0, 0, Math.PI * 2);
  ctx.fill();

  // 머리카락
  ctx.fillStyle = c.hair;
  ctx.beginPath();
  if (dir === 'up') {
    ctx.ellipse(cx, headCy, headR + 1 * u, headR * 1.1, 0, 0, Math.PI * 2);
  } else if (side) {
    ctx.ellipse(cx - flip * 2 * u, headCy - 2 * u, headR + 0.5 * u, headR * 0.9, 0, Math.PI, Math.PI * 2);
    ctx.rect(cx - flip * 2 * u - (flip > 0 ? headR + 0.5 * u : -3 * u), headCy - 3 * u, headR - 2 * u, 9 * u);
  } else {
    ctx.ellipse(cx, headCy - 2 * u, headR + 1 * u, headR * 0.85, 0, Math.PI, Math.PI * 2);
  }
  ctx.fill();

  // 눈
  ctx.fillStyle = '#1b2230';
  if (dir === 'down') {
    rect(ctx, cx - 4.5 * u, headCy + 1 * u, 2 * u, 3 * u, '#1b2230');
    rect(ctx, cx + 2.5 * u, headCy + 1 * u, 2 * u, 3 * u, '#1b2230');
  } else if (side) {
    rect(ctx, cx + flip * 4 * u - 1 * u, headCy + 1 * u, 2 * u, 3 * u, '#1b2230');
  }
}

/** #rrggbb 색을 밝게(+)/어둡게(-) */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
