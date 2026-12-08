import { useState } from 'react';
import type { MissionStep } from '../../../core/types';
import { contrastRatio, readability } from '../contrast';

type Step = Extract<MissionStep, { kind: 'contrast-pick' }>;
type Slot = 'bg' | 'fg';

/** 색 고르기: 배경색·글자색을 골라 미리 보고, 명도 대비가 충분하면 통과 (규칙 기반 계산). */
export default function ContrastPickStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const [bg, setBg] = useState<number | null>(null);
  const [fg, setFg] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);
  const [, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const bgHex = bg !== null ? step.colors[bg].hex : '#ffffff';
  const fgHex = fg !== null ? step.colors[fg].hex : '#9aa5ae';
  const ready = bg !== null && fg !== null;
  const same = ready && bg === fg;
  const ratio = ready ? contrastRatio(bgHex, fgHex) : 0;
  const level = readability(ratio);

  const choose = (slot: Slot, i: number) => {
    if (solved) return;
    setChecked(false);
    if (slot === 'bg') setBg(i);
    else setFg(i);
  };

  const check = () => {
    if (!ready || solved) return;
    setChecked(true);
    if (!same && ratio >= step.minRatio) {
      setSolved(true);
      onSolved();
    } else {
      setTries((t) => {
        if (t + 1 >= 2) setShowHint(true);
        return t + 1;
      });
    }
  };

  const palette = (slot: Slot, label: string, cur: number | null) => (
    <div className="swatch-row">
      <div className="swatch-label">{label}</div>
      <div className="swatch-list" role="radiogroup" aria-label={label}>
        {step.colors.map((c, i) => (
          <button
            key={c.hex}
            role="radio"
            aria-checked={cur === i}
            className={`swatch${cur === i ? ' is-picked' : ''}`}
            onClick={() => choose(slot, i)}
            disabled={solved}
          >
            <span className="swatch-chip" style={{ background: c.hex }} aria-hidden="true" />
            <span className="swatch-name">
              {cur === i ? '✓ ' : ''}
              {c.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="step-layout has-visual">
      <div className="step-visual">
        <div className="poster-preview" style={{ background: bgHex, color: fgHex }} role="img" aria-label={`미리 보기 포스터: ${step.poster.title}`}>
          <div className="poster-title">{step.poster.title}</div>
          <div className="poster-sub">{step.poster.sub}</div>
        </div>
        {ready && (
          <p className="poster-meter" aria-live="polite">
            잘 보임: <span aria-hidden="true">{'★'.repeat(level.stars) + '☆'.repeat(3 - level.stars)}</span> {level.word}
          </p>
        )}
      </div>
      <div className="step-main">
        <p className="step-question">{step.question}</p>
        {palette('bg', '배경색', bg)}
        {palette('fg', '글자색', fg)}
        <div className="robot-run-row">
          <button className="btn btn-primary" onClick={check} disabled={!ready || solved}>
            이 색으로 정하기
          </button>
          {!ready && <span className="robot-count">배경색과 글자색을 하나씩 골라요.</span>}
        </div>
        <div className="step-feedback" aria-live="polite">
          {solved && (
            <p className="fb fb-ok">
              <b>✓ 멀리서도 잘 읽혀요!</b> {step.explain}
            </p>
          )}
          {checked && !solved && (
            <p className="fb fb-retry">
              <b>✗ 다시 골라 봐요.</b>{' '}
              {same ? '배경과 글자가 같은 색이면 글자가 사라져요.' : '두 색의 밝기가 비슷해서 글자가 잘 안 보여요. 밝은 색과 어두운 색을 짝지어 봐요.'}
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
