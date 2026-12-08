import { useEffect, useState, type RefObject } from 'react';
import type { CompletionResult } from '../../core/missionProgress';
import type { MissionDef } from '../../core/types';
import { CoinIcon } from '../common/Icons';

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 0 → 목표값으로 세어 올라가는 숫자 */
function useCountUp(target: number, delay: number): number {
  const [v, setV] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    if (reducedMotion() || target === 0) {
      setV(target);
      return;
    }
    let raf = 0;
    let t0 = 0;
    const dur = 700;
    const tick = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, Math.max(0, (t - t0 - delay) / dur));
      setV(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, delay]);
  return v;
}

/** 완료 화면: 보상이 세어 올라가고, 레벨이 오르면 배너를 띄운다. */
export default function RewardReveal({
  mission,
  result,
  titleRef,
}: {
  mission: MissionDef;
  result: CompletionResult;
  titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const xp = useCountUp(result.reward?.xp ?? 0, 250);
  const coins = useCountUp(result.reward?.coins ?? 0, 550);
  const levelUp = result.levelAfter > result.levelBefore;

  return (
    <div className="reward">
      <div className="reward-badge" aria-hidden="true">
        ✓
      </div>
      <h3 ref={titleRef} tabIndex={-1} className="reward-title">
        미션 완료!
      </h3>
      <p className="reward-outro">{mission.outro}</p>

      {result.reward ? (
        <div className="reward-items" aria-label={`보상: 경험치 ${result.reward.xp}, 코인 ${result.reward.coins}개`}>
          <div className="reward-item xp">
            <span className="reward-icon" aria-hidden="true">★</span>
            <b>+{xp}</b>
            <small>경험치</small>
          </div>
          <div className="reward-item coin">
            <span className="reward-icon" aria-hidden="true">
              <CoinIcon />
            </span>
            <b>+{coins}</b>
            <small>코인</small>
          </div>
        </div>
      ) : (
        <p className="reward-again">✓ 이 미션의 보상은 이미 받았어요. 다시 해 본 것도 좋은 연습이에요!</p>
      )}

      {levelUp && (
        <div className="levelup" role="status">
          <span className="levelup-label">레벨 업!</span>
          <span className="levelup-nums">
            LV {result.levelBefore} <span aria-hidden="true">→</span>
            <span className="sr-only">에서</span> LV {result.levelAfter}
          </span>
        </div>
      )}
      <p className="reward-saved">✓ 진행 기록이 저장됐어요.</p>
    </div>
  );
}
