import { useEffect, useRef, useState } from 'react';
import type { MissionStep, RobotCommand } from '../../../core/types';
import { RobotGridView } from '../MissionVisual';
import { COMMAND_LABEL, END_MESSAGE, isBlockedAhead, runIf, type RunResult } from '../robotSim';

type Step = Extract<MissionStep, { kind: 'robot-if' }>;
type Slot = 'then' | 'else';

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * 조건문 로봇 (규칙 기반 시뮬레이션).
 * 깃발에 닿을 때까지 반복 { 만약 앞이 막혔다면 [then] 아니면 [else] } — 학생은 두 칸에 블록을 고른다.
 */
export default function RobotIfStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const [pick, setPick] = useState<Record<Slot, RobotCommand | null>>({ then: null, else: null });
  const [run, setRun] = useState<RunResult | null>(null);
  const [frame, setFrame] = useState(0);
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const timer = useRef<number | null>(null);

  const running = !!run && frame < run.frames.length - 1;
  const finished = !!run && !running;
  const solved = finished && run.end === 'goal';
  const ready = pick.then !== null && pick.else !== null;

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  useEffect(() => {
    if (!run) return;
    const ms = reducedMotion() ? 60 : 280;
    timer.current = window.setInterval(() => {
      setFrame((f) => {
        if (f >= run.frames.length - 1) {
          if (timer.current) window.clearInterval(timer.current);
          return f;
        }
        return f + 1;
      });
    }, ms);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [run]);

  useEffect(() => {
    if (!finished || !run) return;
    if (run.end === 'goal') onSolved();
    else setTries((t) => t + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, run]);

  useEffect(() => {
    if (tries >= 2) setShowHint(true);
  }, [tries]);

  const choose = (slot: Slot, c: RobotCommand) => {
    if (running || solved) return;
    setRun(null);
    setFrame(0);
    setPick((p) => ({ ...p, [slot]: c }));
  };

  const start = () => {
    if (!ready || running) return;
    setFrame(0);
    setRun(runIf(step.grid, pick.then!, pick.else!));
  };

  const state = run ? run.frames[frame] : undefined;
  const trail = run ? run.frames.slice(0, frame + 1) : [];

  // 지금 실행 중인 갈래 표시: 바로 앞 상태에서 앞이 막혔으면 '만약', 아니면 '아니면'
  const active: Slot | null = running && run && frame > 0 ? (isBlockedAhead(step.grid, run.frames[frame - 1]) ? 'then' : 'else') : null;

  const slotView = (slot: Slot, label: string) => (
    <div className={`if-branch${active === slot ? ' is-active' : ''}`}>
      <div className="if-label">{label}</div>
      <div className="if-choices" role="radiogroup" aria-label={label}>
        {step.blocks.map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={pick[slot] === c}
            className={`code-block${pick[slot] === c ? ' is-picked' : ''}`}
            onClick={() => choose(slot, c)}
            disabled={running || solved}
          >
            <span aria-hidden="true">{COMMAND_LABEL[c].icon}</span> {COMMAND_LABEL[c].text}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="step-layout has-visual robot-step">
      <div className="step-visual">
        <RobotGridView grid={step.grid} robot={state} trail={trail} bumped={finished && run?.end === 'bump'} />
        <p className="robot-legend">
          <span aria-hidden="true">⚑</span> 깃발 · <span className="legend-rock" aria-hidden="true" /> 바위(못 지나가요)
        </p>
      </div>

      <div className="step-main">
        <p className="step-question">{step.question}</p>

        <div className="loop-box if-box" aria-label="조건 프로그램">
          <div className="loop-head">
            <span aria-hidden="true">🔁</span>
            <span>깃발에 닿을 때까지 반복하기</span>
          </div>
          <div className="if-body">
            {slotView('then', '만약 앞이 막혔다면')}
            {slotView('else', '아니면')}
          </div>
        </div>

        <div className="robot-run-row">
          <button className="btn btn-primary" onClick={start} disabled={!ready || running || solved}>
            ▶ 실행
          </button>
          {!ready && <span className="robot-count">두 칸 모두 블록을 골라요.</span>}
        </div>

        <div className="step-feedback" aria-live="polite">
          {running && <p className="fb fb-info">로봇이 움직이는 중이에요…</p>}
          {solved && (
            <p className="fb fb-ok">
              <b>✓ 깃발에 도착했어요!</b> {step.explain}
            </p>
          )}
          {finished && run && run.end !== 'goal' && (
            <p className="fb fb-retry">
              <b>✗ 다시 해 봐요.</b> {run.end === 'short' ? '아직 깃발에 닿지 못했어요. 고른 블록을 바꿔 봐요.' : END_MESSAGE[run.end]}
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
