import type { MissionStep, MissionStepDef } from '../../core/types';

/** 0 ~ n-1 정수 하나 */
function pickIndex(n: number): number {
  return Math.floor(Math.random() * n);
}

/** 배열을 섞은 새 배열 (원본은 그대로) */
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = pickIndex(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 미션을 시작할 때마다 이번 판의 단계를 정한다.
 * - random 단계: variants 중 한 묶음을 골라 펼친다.
 * - choice 단계: 보기 순서를 섞는다 (정답 자리를 외우지 않게).
 * 순서 맞추기 보기는 OrderStep 이 따로 섞는다.
 */
export function rollSteps(defs: readonly MissionStepDef[]): MissionStep[] {
  const out: MissionStep[] = [];
  for (const d of defs) {
    const group = d.kind === 'random' ? (d.variants[pickIndex(d.variants.length)] ?? []) : [d];
    for (const st of group) out.push(st.kind === 'choice' ? { ...st, options: shuffle(st.options) } : st);
  }
  return out;
}
