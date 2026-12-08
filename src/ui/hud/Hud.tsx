import { useEffect, useRef, useState } from 'react';
import { levelFromXp } from '../../config/progression';
import type { StudentProfile } from '../../core/types';
import { CoinIcon, MenuIcon } from '../common/Icons';

/** 값이 늘어나면 "+N" 을 잠깐 띄운다 (보상 획득 피드백). key 가 바뀌어야 애니메이션이 다시 돈다. */
function useGain(value: number): { amount: number; key: number } | null {
  const prev = useRef(value);
  const [gain, setGain] = useState<{ amount: number; key: number } | null>(null);
  useEffect(() => {
    const d = value - prev.current;
    prev.current = value;
    if (d <= 0) return;
    setGain({ amount: d, key: Date.now() });
    const t = window.setTimeout(() => setGain(null), 1800);
    return () => window.clearTimeout(t);
  }, [value]);
  return gain;
}

/** 화면 위쪽 가장자리 HUD. 가운데 탐험 영역을 가리지 않는다. onMenu 가 없으면 메뉴 버튼을 숨긴다 (건물 안). */
export default function Hud({ profile, onMenu }: { profile: StudentProfile; onMenu?: () => void }) {
  const lv = levelFromXp(profile.xp);
  const pct = lv.next ? Math.round((lv.current / lv.next) * 100) : 100;
  const xpGain = useGain(profile.xp);
  const coinGain = useGain(profile.coins);
  const levelGain = useGain(lv.level);

  return (
    <div className="hud-top">
      <div className="panel hud-profile" aria-label="내 정보">
        <div className={`hud-level${levelGain ? ' is-up' : ''}`} key={levelGain?.key ?? 'lv'} aria-label={`레벨 ${lv.level}`}>
          <small>LV</small>
          <b>{lv.level}</b>
        </div>
        <div>
          <div className="hud-name">
            {profile.nickname}
            <span className="hud-grade">{profile.grade}학년</span>
          </div>
          <div
            className="xp-bar"
            role="progressbar"
            aria-label="경험치"
            aria-valuemin={0}
            aria-valuemax={lv.next ?? lv.current}
            aria-valuenow={lv.current}
          >
            <i style={{ width: `${pct}%` }} />
          </div>
          {xpGain && (
            <span className="hud-gain xp-gain" key={xpGain.key} aria-hidden="true">
              +{xpGain.amount} 경험치
            </span>
          )}
          <div className="xp-text">
            경험치 {lv.current}
            {lv.next !== null ? ` / ${lv.next}` : ' (최고 레벨)'}
          </div>
        </div>
      </div>

      <div className="hud-right">
        <div className={`panel hud-coins${coinGain ? ' is-gain' : ''}`} aria-label={`코인 ${profile.coins}개`}>
          <CoinIcon />
          {profile.coins.toLocaleString('ko-KR')}
          {coinGain && (
            <span className="hud-gain coin-gain" key={coinGain.key} aria-hidden="true">
              +{coinGain.amount}
            </span>
          )}
        </div>
        {onMenu && (
          <button className="panel hud-icon-btn" onClick={onMenu} aria-label="메뉴 열기">
            <MenuIcon />
          </button>
        )}
      </div>
    </div>
  );
}
