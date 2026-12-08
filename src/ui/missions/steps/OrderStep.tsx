import { useMemo, useState } from 'react';
import type { MissionStep } from '../../../core/types';

type Step = Extract<MissionStep, { kind: 'order' }>;

/** 정답 순서와 다르게 섞는다 (매번 같은 결과 — 수업에서 화면이 같게). */
function shuffled(n: number, seed: string): number[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.every((v, i) => v === i)) a.reverse();
  return a;
}

/** 순서 맞추기: 보기를 눌러 차례대로 칸에 놓는다 (끌어 놓기 대신 누르기 — 태블릿에서도 쉽게). */
export default function OrderStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const n = step.items.length;
  const pool = useMemo(() => shuffled(n, step.question), [n, step.question]);
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(n).fill(null));
  const [checked, setChecked] = useState(false);
  const [tries, setTries] = useState(0);
  const solved = checked && slots.every((v, i) => v === i);
  const full = slots.every((v) => v !== null);

  const place = (item: number) => {
    if (solved) return;
    const at = slots.indexOf(null);
    if (at < 0) return;
    setChecked(false);
    setSlots((s) => s.map((v, i) => (i === at ? item : v)));
  };
  const unplace = (slot: number) => {
    if (solved) return;
    setChecked(false);
    setSlots((s) => s.map((v, i) => (i === slot ? null : v)));
  };
  const check = () => {
    setChecked(true);
    if (slots.every((v, i) => v === i)) onSolved();
    else setTries((t) => t + 1);
  };
  const keepCorrect = () => {
    setChecked(false);
    setSlots((s) => s.map((v, i) => (v === i ? v : null)));
  };

  return (
    <div className="step-main">
      <p className="step-question">{step.question}</p>
      <ol className="order-slots" aria-label="내가 정한 순서">
        {slots.map((v, i) => {
          const ok = checked && v === i;
          const bad = checked && v !== i;
          return (
            <li key={i} className={`order-slot${v === null ? ' is-empty' : ''}${ok ? ' is-right' : ''}${bad ? ' is-wrong' : ''}`}>
              <span className="order-num" aria-hidden="true">
                {ok ? '✓' : bad ? '✗' : i + 1}
              </span>
              {v === null ? (
                <span className="order-empty">{i + 1}번째 칸 — 아래에서 골라요</span>
              ) : (
                <button className="order-item placed" onClick={() => unplace(i)} disabled={solved} aria-label={`${i + 1}번째: ${step.items[v]} (누르면 빼기)`}>
                  {step.items[v]}
                  {!solved && <span className="order-x" aria-hidden="true">빼기</span>}
                </button>
              )}
              {ok && <span className="sr-only">(맞아요)</span>}
              {bad && <span className="sr-only">(자리가 달라요)</span>}
            </li>
          );
        })}
      </ol>

      {!solved && !full && (
        <div className="order-pool" role="group" aria-label="놓을 수 있는 보기">
          {pool
            .filter((item) => !slots.includes(item))
            .map((item) => (
              <button key={item} className="order-item" onClick={() => place(item)}>
                {step.items[item]}
              </button>
            ))}
        </div>
      )}

      <div className="step-feedback" aria-live="polite">
        {solved && (
          <p className="fb fb-ok">
            <b>✓ 순서가 딱 맞아요!</b> {step.explain}
          </p>
        )}
        {checked && !solved && (
          <p className="fb fb-retry">
            <b>✗ 자리가 다른 것이 있어요.</b> ✗ 표시된 칸을 다시 골라 봐요.{tries >= 2 && step.hint ? ` 힌트: ${step.hint}` : ''}
          </p>
        )}
      </div>

      {!solved && (
        <div className="step-tools">
          {checked ? (
            <button className="btn btn-light" onClick={keepCorrect}>
              ✗ 칸만 비우고 다시 놓기
            </button>
          ) : (
            <button className="btn btn-light" onClick={check} disabled={!full}>
              순서 확인하기
            </button>
          )}
        </div>
      )}
    </div>
  );
}
