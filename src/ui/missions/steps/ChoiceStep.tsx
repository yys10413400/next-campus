import { useState } from 'react';
import type { MissionStep } from '../../../core/types';
import MissionVisual from '../MissionVisual';

type Step = Extract<MissionStep, { kind: 'choice' }>;

/** 선택형 퀴즈. 정답을 고를 때까지 다시 고를 수 있다 (점수를 매기지 않는다). */
export default function ChoiceStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const solved = picked !== null && !!step.options[picked].correct;

  const pick = (i: number) => {
    if (solved) return;
    setPicked(i);
    if (step.options[i].correct) onSolved();
    else setWrong((w) => (w.includes(i) ? w : [...w, i]));
  };

  const last = picked !== null ? step.options[picked] : null;

  return (
    <div className={`step-layout${step.visual ? ' has-visual' : ''}`}>
      {step.visual && (
        <div className="step-visual">
          <MissionVisual visual={step.visual} />
        </div>
      )}
      <div className="step-main">
        <p className="step-question">{step.question}</p>
        <div className={`choice-list${step.options.some((o) => o.visual) ? ' has-pics' : ''}`} role="group" aria-label="보기">
          {step.options.map((o, i) => {
            const isWrong = wrong.includes(i);
            const isRight = solved && picked === i;
            return (
              <button
                key={i}
                className={`choice-opt${isWrong ? ' is-wrong' : ''}${isRight ? ' is-right' : ''}`}
                onClick={() => pick(i)}
                disabled={isWrong || (solved && !isRight)}
                aria-pressed={isRight}
              >
                <span className="choice-mark" aria-hidden="true">
                  {isRight ? '✓' : isWrong ? '✗' : String.fromCharCode(65 + i)}
                </span>
                {o.visual && (
                  <span className="choice-pic">
                    <MissionVisual visual={o.visual} />
                  </span>
                )}
                <span>{o.text}</span>
                {isWrong && <span className="sr-only">(다시 생각해 봐요)</span>}
                {isRight && <span className="sr-only">(정답)</span>}
              </button>
            );
          })}
        </div>
        <div className="step-feedback" aria-live="polite">
          {solved && (
            <p className="fb fb-ok">
              <b>✓ 정답이에요!</b> {step.explain}
            </p>
          )}
          {!solved && last && (
            <p className="fb fb-retry">
              <b>✗ 다시 생각해 봐요.</b> {last.feedback ?? '다른 보기를 골라 봐요.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
