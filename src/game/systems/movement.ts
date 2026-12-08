import type { Direction } from '../../core/types';

/**
 * 입력 벡터 → 이동 속도·바라보는 방향.
 * - 대각선은 길이를 1로 보정해 더 빨라지지 않게 한다.
 * - 아날로그(조이스틱)는 민 정도만큼 속도를 낸다 (최대 1).
 * - 4방향 애니메이션: 더 크게 움직이는 축을 따른다.
 */
export function resolveMovement(ix: number, iy: number, speed: number, prev: Direction) {
  let len = Math.hypot(ix, iy);
  if (len < 0.0001) return { vx: 0, vy: 0, moving: false, dir: prev };
  const scale = Math.min(1, len) / len;
  const nx = ix * scale;
  const ny = iy * scale;
  len = Math.min(1, len);
  let dir: Direction;
  if (Math.abs(nx) > Math.abs(ny) + 0.05) dir = nx < 0 ? 'left' : 'right';
  else if (Math.abs(ny) > Math.abs(nx) + 0.05) dir = ny < 0 ? 'up' : 'down';
  else {
    // 거의 정확한 대각선: 지금 방향이 두 성분 중 하나면 유지 (방향 떨림 방지)
    const h: Direction = nx < 0 ? 'left' : 'right';
    const v: Direction = ny < 0 ? 'up' : 'down';
    dir = prev === h || prev === v ? prev : v;
  }
  return { vx: nx * speed, vy: ny * speed, moving: true, dir };
}
