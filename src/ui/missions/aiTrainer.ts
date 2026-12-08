import type { AiSample } from '../../core/types';

/**
 * AI 가르치기 단계의 학습·예측 (화면과 분리된 순수 계산).
 * 방식: 최근접 이웃(1-NN). 학습 = 이름표 붙은 예시를 기억하기,
 * 예측 = 새 예시와 특징이 가장 닮은(거리가 가장 짧은) 기억 속 예시의 이름표를 따라 하기.
 * 정해 둔 규칙이 아니라 학생이 준 데이터에서 답이 나오므로, 데이터가 바뀌면 AI 의 답도 바뀐다.
 */

export interface TrainedExample {
  sample: AiSample;
  /** 학습에 쓰인 이름표 (학생이 붙인 것 — 정답과 다를 수 있다) */
  label: string;
}

export interface Prediction {
  test: AiSample;
  /** AI 가 고른 이름표 */
  label: string;
  /** 가장 닮았다고 본 예시 */
  nearest: TrainedExample;
  correct: boolean;
}

export function distance(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    s += d * d;
  }
  return Math.sqrt(s);
}

/** 학습 데이터가 비어 있으면 null */
export function predict(examples: TrainedExample[], test: AiSample[]): Prediction[] | null {
  if (examples.length === 0) return null;
  return test.map((t) => {
    let best = examples[0];
    let bestD = distance(t.f, best.sample.f);
    for (const e of examples.slice(1)) {
      const d = distance(t.f, e.sample.f);
      if (d < bestD) {
        best = e;
        bestD = d;
      }
    }
    return { test: t, label: best.label, nearest: best, correct: best.label === t.label };
  });
}
