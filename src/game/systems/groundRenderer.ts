import Phaser from 'phaser';
import type { BuildingDef, GroundRect, MapDef, Rect, SurfaceKind } from '../../core/types';

/**
 * 재질 타일로 바닥 그리기.
 * - 잔디를 맵 전체에 깔고, map.ground 의 사각형(도로·보행로·광장·연못)을 배열 순서대로 위에 깐다
 *   (뒤에 있는 항목이 위. 임시 바닥 그리기와 같은 순서).
 * - 건물 입구 앞 보행로, 가장자리 연석, 도로 가운데 점선을 더한다.
 * 좌표·크기는 모두 config/map.ts 에서 온다. 이 파일에는 콘텐츠 값이 없다.
 */

interface Layered extends Rect {
  kind: GroundRect['kind'];
  layer: number;
}

const surfaceOf = (kind: GroundRect['kind']): SurfaceKind => (kind === 'lawn' ? 'grass' : kind);

/** 재질 이미지가 모두 설정되어 있고 실제로 불러와졌는지 */
export function canUseTiledGround(scene: Phaser.Scene, map: MapDef): boolean {
  return Object.values(map.groundStyle.surfaces).every((s) => s.src && scene.textures.exists(s.textureKey));
}

/** 반복 텍스처 사각형. tileWidth/Height(월드 px)에 맞춰 이미지 배율을 정한다 */
function tiled(scene: Phaser.Scene, map: MapDef, kind: SurfaceKind, r: Rect, depth: number) {
  const s = map.groundStyle.surfaces[kind];
  const src = scene.textures.get(s.textureKey).getSourceImage() as { width: number; height: number };
  return scene.add
    .tileSprite(r.x, r.y, r.width, r.height, s.textureKey)
    .setOrigin(0, 0)
    .setTileScale(s.tileWidth / src.width, s.tileHeight / src.height)
    .setDepth(depth);
}

const inside = (r: Rect, x: number, y: number) => x > r.x && x < r.x + r.width && y > r.y && y < r.y + r.height;

/** 정렬된 표본 위치들을 연속 구간으로 묶는다 */
function runs(samples: number[], step: number): [number, number][] {
  const out: [number, number][] = [];
  for (const t of samples) {
    const last = out[out.length - 1];
    if (last && t - last[1] <= step + 0.01) last[1] = t;
    else out.push([t, t]);
  }
  return out;
}

export function drawTiledGround(scene: Phaser.Scene, map: MapDef, buildings: BuildingDef[], baseDepth: number) {
  const style = map.groundStyle;

  // 1) 잔디 전체
  tiled(scene, map, 'grass', { x: 0, y: 0, width: map.width, height: map.height }, baseDepth);

  // 2) 바닥 사각형 + 건물 앞 보행로 (보행로는 맨 위 층)
  const rects: Layered[] = map.ground
    .filter((g) => g.kind !== 'lawn')
    .map((g, i) => ({ ...g, layer: i + 1 }));
  const top = rects.length + 1;
  for (const b of buildings) {
    const a = b.apron === undefined ? style.buildingApron : b.apron;
    if (!a) continue;
    rects.push({ kind: 'walkway', layer: top, x: b.anchor.x + b.entrance.x + a.x, y: b.anchor.y + a.y, width: a.width, height: a.height });
  }
  for (const r of rects) tiled(scene, map, surfaceOf(r.kind), r, baseDepth + r.layer);

  const topDepth = baseDepth + rects.length + 10;

  // 3) 가장자리 연석: 바깥이 잔디이고, 안쪽이 더 위층에 덮이지 않은 구간에만 두른다
  const ew = style.edgeWidth;
  const edgeSrc = scene.textures.get(style.surfaces.edge.textureKey).getSourceImage() as { width: number; height: number };
  const step = 4;
  const coveredAbove = (self: Layered, x: number, y: number) => rects.some((o) => o !== self && o.layer > self.layer && inside(o, x, y));
  const onSurface = (x: number, y: number) => rects.some((o) => inside(o, x, y));
  for (const r of rects) {
    if (!style.edgedKinds.includes(r.kind)) continue;
    const sides: { horiz: boolean; fixed: number; from: number; len: number; out: number; angle: number }[] = [
      { horiz: true, fixed: r.y, from: r.x, len: r.width, out: -1, angle: 180 },
      { horiz: true, fixed: r.y + r.height, from: r.x, len: r.width, out: 1, angle: 0 },
      { horiz: false, fixed: r.x, from: r.y, len: r.height, out: -1, angle: 90 },
      { horiz: false, fixed: r.x + r.width, from: r.y, len: r.height, out: 1, angle: -90 },
    ];
    for (const s of sides) {
      const keep: number[] = [];
      for (let t = s.from + step / 2; t < s.from + s.len; t += step) {
        const [ox, oy] = s.horiz ? [t, s.fixed + s.out * 3] : [s.fixed + s.out * 3, t];
        const [ix, iy] = s.horiz ? [t, s.fixed - s.out * 3] : [s.fixed - s.out * 3, t];
        if (!onSurface(ox, oy) && !coveredAbove(r, ix, iy)) keep.push(t);
      }
      for (const [a, b] of runs(keep, step)) {
        let start = a - step / 2;
        let end = b + step / 2;
        // 모서리에서는 연석이 이어지도록 띠 두께만큼 늘린다
        if (start - s.from < step) start -= ew;
        if (s.from + s.len - end < step) end += ew;
        const len = end - start;
        const mid = start + len / 2;
        const [cx, cy] = s.horiz ? [mid, s.fixed + (s.out * ew) / 2] : [s.fixed + (s.out * ew) / 2, mid];
        // 띠 두께에 맞춰 연석 이미지 비율 유지. 이미지 윗줄(포장면 쪽)이 영역 안쪽을 향하도록 회전
        const k = ew / edgeSrc.height;
        scene.add
          .tileSprite(cx, cy, len, ew, style.surfaces.edge.textureKey)
          .setTileScale(k, k)
          .setAngle(s.angle)
          .setDepth(topDepth);
      }
    }
  }

  // 4) 도로 가운데 점선: 다른 도로와 겹치는 교차로, 위층에 덮인 곳은 건너뛴다
  const line = style.roadCenterLine;
  if (line) {
    const g = scene.add.graphics().setDepth(topDepth + 1);
    g.fillStyle(line.color, line.alpha);
    for (const r of rects) {
      if (r.kind !== 'road') continue;
      const horiz = r.width >= r.height;
      const len = horiz ? r.width : r.height;
      const blocked = (x: number, y: number) => rects.some((o) => o !== r && (o.kind === 'road' || o.layer > r.layer) && inside(o, x, y));
      for (let t = 0; t + line.dash <= len; t += line.dash + line.gap) {
        const pts = [t, t + line.dash / 2, t + line.dash].map((u) =>
          horiz ? [r.x + u, r.y + r.height / 2] : [r.x + r.width / 2, r.y + u],
        );
        if (pts.some(([x, y]) => blocked(x, y))) continue;
        if (horiz) g.fillRect(r.x + t, r.y + r.height / 2 - line.width / 2, line.dash, line.width);
        else g.fillRect(r.x + r.width / 2 - line.width / 2, r.y + t, line.width, line.dash);
      }
    }
  }
}
