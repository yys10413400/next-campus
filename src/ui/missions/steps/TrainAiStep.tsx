import { useEffect, useRef, useState } from 'react';
import type { MissionStep } from '../../../core/types';
import { predict, type Prediction, type TrainedExample } from '../aiTrainer';
import SampleIcon from '../SampleIcon';

type Step = Extract<MissionStep, { kind: 'train-ai' }>;

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * AI 가르치기: 예시를 바구니(이름표)에 넣어 학습 데이터를 만들고 → 학습 → 처음 보는 시험 예시로 확인.
 * 데이터를 고치면 결과가 지워지고 다시 학습해야 한다. 틀려도 점수를 깎지 않는다.
 */
export default function TrainAiStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  // 학생이 붙인 이름표: pool 예시 id → 이름표 id
  const [sorted, setSorted] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Prediction[] | null>(null);
  const [training, setTraining] = useState(false);
  const [tries, setTries] = useState(0);
  const timer = useRef<number | null>(null);

  const solved = !!results && results.every((r) => r.correct);
  const sortedCount = Object.keys(sorted).length;
  const labelName = (id: string) => step.labels.find((l) => l.id === id)?.name ?? id;

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const edit = (fn: (s: Record<string, string>) => Record<string, string>) => {
    if (training || solved) return;
    setResults(null);
    setSorted(fn);
  };
  const put = (id: string, label: string) => edit((s) => ({ ...s, [id]: label }));
  const takeOut = (id: string) =>
    edit((s) => {
      const n = { ...s };
      delete n[id];
      return n;
    });

  const examples: TrainedExample[] = [
    ...step.given.map((sample) => ({ sample, label: sample.label })),
    ...step.pool.filter((p) => sorted[p.id]).map((sample) => ({ sample, label: sorted[sample.id] })),
  ];

  const train = () => {
    if (training || examples.length === 0 || sortedCount < step.minSorted) return;
    setTraining(true);
    setResults(null);
    timer.current = window.setTimeout(
      () => {
        const r = predict(examples, step.test);
        setTraining(false);
        setResults(r);
        if (r && r.every((x) => x.correct)) onSolved();
        else setTries((t) => t + 1);
      },
      reducedMotion() ? 50 : 900,
    );
  };

  const unsorted = step.pool.filter((p) => !sorted[p.id]);
  const wrongCount = results ? results.filter((r) => !r.correct).length : 0;
  const needMore = step.minSorted - sortedCount;

  return (
    <div className="step-main train-step">
      <p className="step-question">{step.question}</p>
      <p className="train-features">
        <b>AI가 보는 특징</b> {step.features.join(' · ')}
      </p>

      {/* 학습 데이터: 이름표별 바구니 */}
      <div
        className="train-bins"
        role="group"
        aria-label="학습 데이터 바구니"
        style={{ gridTemplateColumns: `repeat(${step.labels.length}, minmax(0, 1fr))` }}
      >
        {step.labels.map((l) => {
          const inBin = examples.filter((e) => e.label === l.id);
          return (
            <section key={l.id} className="train-bin" aria-label={`${l.name} 바구니, 예시 ${inBin.length}개`}>
              <h4>
                {l.name} <span className="train-count">{inBin.length}개</span>
              </h4>
              <div className="train-bin-items">
                {inBin.length === 0 && <span className="train-empty">비어 있어요</span>}
                {inBin.map((e) => {
                  const mine = !!sorted[e.sample.id];
                  return mine ? (
                    <button
                      key={e.sample.id}
                      className="train-chip is-mine"
                      onClick={() => takeOut(e.sample.id)}
                      disabled={training || solved}
                      title={`${e.sample.name} (누르면 빼기)`}
                      aria-label={`${e.sample.name}, 내가 넣은 예시 (누르면 빼기)`}
                    >
                      <SampleIcon look={e.sample.look} size={34} />
                    </button>
                  ) : (
                    <span key={e.sample.id} className="train-chip" title={`${e.sample.name} (처음부터 있던 예시)`}>
                      <SampleIcon look={e.sample.look} size={34} />
                      <span className="sr-only">{e.sample.name}, 처음부터 있던 예시</span>
                    </span>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* 이름표를 붙일 예시 */}
      {unsorted.length > 0 && !solved && (
        <div className="train-pool">
          <h4>바구니에 넣을 예시 — 알맞은 이름표를 눌러요</h4>
          <ul>
            {unsorted.map((p) => (
              <li key={p.id} className="train-card">
                <SampleIcon look={p.look} />
                <span className="train-name">{p.name}</span>
                <span className="train-label-btns" role="group" aria-label={`${p.name}에 붙일 이름표`}>
                  {step.labels.map((l) => (
                    <button key={l.id} className="btn btn-light train-label-btn" onClick={() => put(p.id, l.id)} disabled={training}>
                      {l.name}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!solved && (
        <div className="step-tools train-run">
          <button className="btn btn-primary" onClick={train} disabled={training || examples.length === 0 || needMore > 0}>
            {training ? 'AI가 배우는 중…' : results ? '다시 학습시키기' : 'AI 학습시키기'}
          </button>
          <span className="train-run-note">
            {needMore > 0 ? `예시를 ${needMore}개 더 바구니에 넣어야 해요.` : `학습 데이터 ${examples.length}개`}
          </span>
        </div>
      )}

      {/* 시험: 학습에 쓰지 않은 예시 */}
      <div className="train-test" aria-live="polite" aria-busy={training}>
        <h4>시험 — AI가 처음 보는 예시</h4>
        <ul>
          {step.test.map((t, i) => {
            const r = results?.[i];
            return (
              <li key={t.id} className={`train-result${r ? (r.correct ? ' is-right' : ' is-wrong') : ''}${training ? ' is-thinking' : ''}`}>
                <SampleIcon look={t.look} />
                <span className="train-name">{t.name}</span>
                {r ? (
                  <span className="train-answer">
                    <span className="train-mark" aria-hidden="true">
                      {r.correct ? '✓' : '✗'}
                    </span>
                    AI의 답: <b>{labelName(r.label)}</b>
                    <span className="sr-only">{r.correct ? '(맞았어요)' : '(틀렸어요)'}</span>
                    <small>
                      가장 닮은 예시: <SampleIcon look={r.nearest.sample.look} size={22} /> {r.nearest.sample.name} ({labelName(r.nearest.label)} 바구니)
                    </small>
                  </span>
                ) : (
                  <span className="train-answer is-pending">{training ? '생각하는 중…' : 'AI의 답: ?'}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="step-feedback" aria-live="polite">
        {solved && (
          <p className="fb fb-ok">
            <b>✓ AI가 시험을 모두 맞혔어요!</b> {step.explain}
          </p>
        )}
        {results && !solved && (
          <p className="fb fb-retry">
            <b>✗ AI가 {wrongCount}개를 틀렸어요.</b> 틀린 예시의 ‘가장 닮은 예시’를 살펴보고, 바구니의 데이터를 고치거나 더 넣은 뒤 다시 학습시켜 봐요.
          </p>
        )}
        {results && !solved && tries >= 2 && <p className="fb fb-hint">힌트: {step.hint}</p>}
      </div>
    </div>
  );
}
