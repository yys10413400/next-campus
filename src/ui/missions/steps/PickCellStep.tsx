import { useState } from 'react';
import type { MissionStep } from '../../../core/types';

type Step = Extract<MissionStep, { kind: 'pick-cell' }>;

/** 칸 고르기: 카드 격자에서 정답 칸을 누른다. 틀린 칸은 ✗ 로 남고, 두 번 틀리면 힌트가 보인다. */
export default function PickCellStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const rows = step.rows.length;
  const cols = step.rows[0]?.length ?? 0;

  const pick = (x: number, y: number) => {
    if (solved) return;
    if (x === step.answer.x && y === step.answer.y) {
      setSolved(true);
      onSolved();
    } else {
      setWrong((w) => {
        const next = w.includes(`${x},${y}`) ? w : [...w, `${x},${y}`];
        if (next.length >= 2) setShowHint(true);
        return next;
      });
    }
  };

  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const on = step.rows[y][x] === '1';
      const extra = !!step.extraLine && (x === cols - 1 || y === rows - 1);
      const isWrong = wrong.includes(`${x},${y}`);
      const isRight = solved && x === step.answer.x && y === step.answer.y;
      cells.push(
        <button
          key={`${x}-${y}`}
          className={`pick-card${on ? ' is-on' : ''}${extra ? ' is-extra' : ''}${isWrong ? ' is-wrong' : ''}${isRight ? ' is-right' : ''}`}
          onClick={() => pick(x, y)}
          disabled={solved || isWrong}
          aria-label={`${y + 1}번째 줄 ${x + 1}번째 카드, ${on ? '색 면' : '뒷면'}${isWrong ? ', 아니에요' : ''}${isRight ? ', 정답' : ''}`}
        >
          {isWrong ? '✗' : isRight ? '✓' : ''}
        </button>,
      );
    }
  }

  return (
    <div className="step-layout has-visual">
      <div className="step-visual">
        <div className="pick-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} role="group" aria-label="카드 격자 (누르면 골라요)">
          {cells}
        </div>
        <p className="pick-legend">
          <span className="pick-swatch on" aria-hidden="true" /> 색 면 · <span className="pick-swatch off" aria-hidden="true" /> 뒷면
          {step.extraLine && (
            <>
              {' '}
              · <span className="pick-swatch extra" aria-hidden="true" /> 마술사가 더한 카드
            </>
          )}
        </p>
      </div>
      <div className="step-main">
        <p className="step-question">{step.question}</p>
        <div className="step-feedback" aria-live="polite">
          {solved && (
            <p className="fb fb-ok">
              <b>✓ 찾았어요!</b> {step.explain}
            </p>
          )}
          {!solved && wrong.length > 0 && (
            <p className="fb fb-retry">
              <b>✗ 그 칸이 아니에요.</b> {step.retry ?? '다시 찾아봐요.'}
            </p>
          )}
          {showHint && !solved && <p className="fb fb-hint">💡 힌트: {step.hint}</p>}
        </div>
        {!showHint && !solved && (
          <button className="link-btn" onClick={() => setShowHint(true)}>
            💡 힌트 보기
          </button>
        )}
      </div>
    </div>
  );
}
