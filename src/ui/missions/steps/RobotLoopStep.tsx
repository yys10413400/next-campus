import { useEffect, useRef, useState } from 'react';
import type { MissionStep, RobotCommand } from '../../../core/types';
import { RobotGridView } from '../MissionVisual';
import { COMMAND_LABEL, END_MESSAGE, runLoop, type RunResult } from '../robotSim';

type Step = Extract<MissionStep, { kind: 'robot-loop' }>;

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 반복 블록으로 로봇 움직이기 (규칙 기반 시뮬레이션). */
export default function RobotLoopStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const [body, setBody] = useState<RobotCommand[]>([]);
  const [repeat, setRepeat] = useState(2);
  const [run, setRun] = useState<RunResult | null>(null);
  const [frame, setFrame] = useState(0);
  const [tries, setTries] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const timer = useRef<number | null>(null);

  const running = !!run && frame < run.frames.length - 1;
  const finished = !!run && !running;
  const solved = finished && run.end === 'goal';

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  // 실행 애니메이션: 명령 하나씩 한 칸
  useEffect(() => {
    if (!run) return;
    const ms = reducedMotion() ? 60 : 320;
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
    // 결과가 정해질 때 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, run]);

  useEffect(() => {
    if (tries >= 2) setShowHint(true);
  }, [tries]);

  const edit = (fn: () => void) => {
    if (running || solved) return;
    setRun(null);
    setFrame(0);
    fn();
  };

  const start = () => {
    if (body.length === 0 || running) return;
    setFrame(0);
    setRun(runLoop(step.grid, body, repeat));
  };

  const state = run ? run.frames[frame] : undefined;
  const trail = run ? run.frames.slice(0, frame + 1) : [];
  const totalCommands = body.length * repeat;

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

        <div className="block-palette" role="group" aria-label="명령 블록 (누르면 반복 상자에 들어가요)">
          {step.blocks.map((c) => (
            <button
              key={c}
              className="code-block"
              onClick={() => edit(() => setBody((b) => (b.length < step.maxBody ? [...b, c] : b)))}
              disabled={running || solved || body.length >= step.maxBody}
            >
              <span aria-hidden="true">{COMMAND_LABEL[c].icon}</span> {COMMAND_LABEL[c].text}
            </button>
          ))}
        </div>

        <div className="loop-box" aria-label="반복 상자">
          <div className="loop-head">
            <span aria-hidden="true">🔁</span>
            <button className="loop-count-btn" onClick={() => edit(() => setRepeat((r) => Math.max(1, r - 1)))} disabled={running || solved || repeat <= 1} aria-label="반복 횟수 줄이기">
              −
            </button>
            <b className="loop-count" aria-live="polite">
              {repeat}번
            </b>
            <button className="loop-count-btn" onClick={() => edit(() => setRepeat((r) => Math.min(step.maxRepeat, r + 1)))} disabled={running || solved || repeat >= step.maxRepeat} aria-label="반복 횟수 늘리기">
              +
            </button>
            <span>반복하기</span>
          </div>
          <ol className="loop-body">
            {body.length === 0 && <li className="loop-empty">위의 명령 블록을 눌러 넣어요 (최대 {step.maxBody}개)</li>}
            {body.map((c, i) => (
              <li key={i} className={`code-block in-loop${running && run && (frame - 1) % body.length === i && frame > 0 ? ' is-active' : ''}`}>
                <span aria-hidden="true">{COMMAND_LABEL[c].icon}</span> {COMMAND_LABEL[c].text}
              </li>
            ))}
          </ol>
          <div className="loop-tools">
            <button className="btn btn-light btn-s" onClick={() => edit(() => setBody((b) => b.slice(0, -1)))} disabled={running || solved || body.length === 0}>
              마지막 블록 빼기
            </button>
            <button className="btn btn-light btn-s" onClick={() => edit(() => setBody([]))} disabled={running || solved || body.length === 0}>
              모두 비우기
            </button>
          </div>
        </div>

        <div className="robot-run-row">
          <button className="btn btn-primary" onClick={start} disabled={body.length === 0 || running || solved}>
            ▶ 실행
          </button>
          <span className="robot-count">
            명령 {body.length}개 × {repeat}번 = 로봇이 {totalCommands}번 움직여요
          </span>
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
              <b>✗ 다시 해 봐요.</b> {END_MESSAGE[run.end]}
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
