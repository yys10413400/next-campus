import { levelFromXp } from '../../config/progression';
import type { StudentProfile } from '../../core/types';
import { CoinIcon, MenuIcon } from '../common/Icons';

/** 화면 위쪽 가장자리 HUD. 가운데 탐험 영역을 가리지 않는다. */
export default function Hud({ profile, onMenu }: { profile: StudentProfile; onMenu: () => void }) {
  const lv = levelFromXp(profile.xp);
  const pct = lv.next ? Math.round((lv.current / lv.next) * 100) : 100;

  return (
    <div className="hud-top">
      <div className="panel hud-profile" aria-label="내 정보">
        <div className="hud-level" aria-label={`레벨 ${lv.level}`}>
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
          <div className="xp-text">
            경험치 {lv.current}
            {lv.next !== null ? ` / ${lv.next}` : ' (최고 레벨)'}
          </div>
        </div>
      </div>

      <div className="hud-right">
        <div className="panel hud-coins" aria-label={`코인 ${profile.coins}개`}>
          <CoinIcon />
          {profile.coins.toLocaleString('ko-KR')}
        </div>
        <button className="panel hud-icon-btn" onClick={onMenu} aria-label="메뉴 열기">
          <MenuIcon />
        </button>
      </div>
    </div>
  );
}
