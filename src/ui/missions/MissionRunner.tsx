import { useEffect, useRef, useState } from 'react';
import type { CompletionResult } from '../../core/missionProgress';
import type { MissionDef, MissionStep } from '../../core/types';
import { CoinIcon } from '../common/Icons';
import AiKindTag from './AiKindTag';
import MissionVisual from './MissionVisual';
import ChoiceStep from './steps/ChoiceStep';
import OrderStep from './steps/OrderStep';
import RobotLoopStep from './steps/RobotLoopStep';
import TrainAiStep from './steps/TrainAiStep';
import PromptBuildStep from './steps/PromptBuildStep';
import RobotIfStep from './steps/RobotIfStep';
import PickCellStep from './steps/PickCellStep';
import ContrastPickStep from './steps/ContrastPickStep';
import RewardReveal from './RewardReveal';
import { rollSteps } from './rollSteps';

interface Props {
  mission: MissionDef;
  alreadyDone: boolean;
  /** "시작하기"를 눌렀을 때 (진행 중 기록) */
  onStart: () => void;
  /** 마지막 단계를 마쳤을 때. 보상 지급·저장 결과를 돌려준다 */
  onComplete: () => CompletionResult;
  onClose: () => void;
}

type Phase = { kind: 'intro' } | { kind: 'step'; index: number } | { kind: 'done'; result: CompletionResult };

/**
 * 미션 실행기: 시작 안내 → 단계별 진행 → 완료·보상.
 * 단계 화면은 step.kind 로 고른다. 새 종류를 만들면 StepView 에 한 줄 추가한다.
 */
export default function MissionRunner({ mission, alreadyDone, onStart, onComplete, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [solved, setSolved] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);
  // 이번 판의 단계 (random 단계를 뽑고 보기를 섞은 결과). 시작할 때마다 새로 뽑는다.
  const [steps, setSteps] = useState<MissionStep[]>(() => rollSteps(mission.steps));
  const total = steps.length;
  const mainBtn = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // 단계가 바뀌면 제목으로 포커스 (화면 읽기 프로그램이 새 단계를 읽게)
  useEffect(() => {
    if (phase.kind === 'intro') mainBtn.current?.focus();
    else titleRef.current?.focus();
  }, [phase]);

  // Esc: 진행 중이면 그만둘지 묻고, 안내·완료 화면이면 닫기
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (phaseRef.current.kind === 'step') setConfirmQuit((v) => !v);
      else onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const begin = () => {
    onStart();
    const rolled = rollSteps(mission.steps);
    setSteps(rolled);
    setSolved(rolled[0]?.kind === 'explain');
    setPhase({ kind: 'step', index: 0 });
  };

  const next = () => {
    if (phase.kind !== 'step') return;
    const n = phase.index + 1;
    if (n >= total) {
      setPhase({ kind: 'done', result: onComplete() });
      return;
    }
    setSolved(steps[n].kind === 'explain');
    setPhase({ kind: 'step', index: n });
  };

  const step = phase.kind === 'step' ? steps[phase.index] : null;

  return (
    <div className="runner-backdrop">
      <section className="runner panel" role="dialog" aria-modal="true" aria-labelledby="runner-title">
        <header className="runner-head">
          <div className="runner-title-row">
            <h2 id="runner-title" className="runner-mission">
              {mission.title}
            </h2>
            <AiKindTag kind={mission.aiKind} />
          </div>
          {phase.kind === 'step' && (
            <div className="runner-progress" aria-label={`${total}단계 중 ${phase.index + 1}단계`}>
              {steps.map((_, i) => (
                <i key={i} className={i < phase.index ? 'done' : i === phase.index ? 'now' : ''} />
              ))}
              <span>
                {phase.index + 1} / {total}
              </span>
            </div>
          )}
          <button className="btn btn-ghost runner-close" onClick={() => (phase.kind === 'step' ? setConfirmQuit(true) : onClose())}>
            {phase.kind === 'step' ? '그만하기' : '닫기'}
          </button>
        </header>

        <div className="runner-body">
          {phase.kind === 'intro' && (
            <div className="runner-intro">
              <p className="runner-summary">{mission.summary}</p>
              <h3>이 미션에서 할 일</h3>
              <ul className="goal-list">
                {mission.goals.map((g) => (
                  <li key={g}>
                    <span aria-hidden="true">◆</span> {g}
                  </li>
                ))}
              </ul>
              <dl className="intro-facts">
                <div>
                  <dt>걸리는 시간</dt>
                  <dd>약 {mission.minutes}분 · {total}단계</dd>
                </div>
                <div>
                  <dt>활동 방식</dt>
                  <dd>
                    <AiKindTag kind={mission.aiKind} withHelp />
                  </dd>
                </div>
                <div>
                  <dt>보상</dt>
                  <dd>
                    {alreadyDone ? (
                      <span>✓ 이미 받았어요 (보상은 처음 한 번만 받아요)</span>
                    ) : (
                      <span className="reward-inline">
                        경험치 +{mission.reward.xp} · <CoinIcon /> 코인 +{mission.reward.coins}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          {step && phase.kind === 'step' && (
            <div className="runner-step" key={phase.index}>
              <h3 ref={titleRef} tabIndex={-1} className="step-title">
                {step.title}
              </h3>
              <StepView step={step} onSolved={() => setSolved(true)} />
            </div>
          )}

          {phase.kind === 'done' && <RewardReveal mission={mission} result={phase.result} titleRef={titleRef} />}
        </div>

        <footer className="runner-foot">
          {phase.kind === 'intro' && (
            <button ref={mainBtn} className="btn btn-primary btn-lg" onClick={begin}>
              {alreadyDone ? '다시 해 보기' : '미션 시작하기'}
            </button>
          )}
          {phase.kind === 'step' && (
            <>
              {!solved && <span className="foot-hint">문제를 풀면 다음으로 갈 수 있어요.</span>}
              <button className="btn btn-primary btn-lg" onClick={next} disabled={!solved}>
                {phase.index + 1 >= total ? '미션 완료!' : '다음 →'}
              </button>
            </>
          )}
          {phase.kind === 'done' && (
            <button className="btn btn-primary btn-lg" onClick={onClose} autoFocus>
              건물로 돌아가기
            </button>
          )}
        </footer>

        {confirmQuit && (
          <div className="runner-confirm" role="alertdialog" aria-modal="true" aria-labelledby="quit-title">
            <div className="panel modal">
              <h2 id="quit-title">미션을 그만할까요?</h2>
              <p>지금 그만하면 다음에 처음부터 다시 해야 해요.</p>
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={onClose}>
                  그만하기
                </button>
                <button className="btn btn-primary" onClick={() => setConfirmQuit(false)} autoFocus>
                  계속하기
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function StepView({ step, onSolved }: { step: MissionStep; onSolved: () => void }) {
  switch (step.kind) {
    case 'explain':
      return (
        <div className={`step-layout${step.visual ? ' has-visual' : ''}`}>
          {step.visual && (
            <div className="step-visual">
              <MissionVisual visual={step.visual} />
            </div>
          )}
          <div className="step-main explain-body">
            {step.body.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        </div>
      );
    case 'choice':
      return <ChoiceStep step={step} onSolved={onSolved} />;
    case 'order':
      return <OrderStep step={step} onSolved={onSolved} />;
    case 'robot-loop':
      return <RobotLoopStep step={step} onSolved={onSolved} />;
    case 'train-ai':
      return <TrainAiStep step={step} onSolved={onSolved} />;
    case 'prompt-build':
      return <PromptBuildStep step={step} onSolved={onSolved} />;
    case 'robot-if':
      return <RobotIfStep step={step} onSolved={onSolved} />;
    case 'pick-cell':
      return <PickCellStep step={step} onSolved={onSolved} />;
    case 'contrast-pick':
      return <ContrastPickStep step={step} onSolved={onSolved} />;
  }
}
