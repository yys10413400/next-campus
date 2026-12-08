import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { getInterior } from '../../config/interiors';
import { getMissions } from '../../content/missions';
import { completeMission, getProgress, startMission } from '../../core/missionProgress';
import type { BuildingDef, InteriorDef, MissionDef, StudentProfile } from '../../core/types';
import { CoinIcon } from '../common/Icons';
import Hud from '../hud/Hud';
import AiKindTag from '../missions/AiKindTag';
import MissionRunner from '../missions/MissionRunner';

interface Props {
  building: BuildingDef;
  profile: StudentProfile;
  setProfile: Dispatch<SetStateAction<StudentProfile | null>>;
  onExit: () => void;
}

/**
 * 건물 내부: 건물마다 다른 방(설정 파일의 색·소품 또는 내부 그림) + 미션 보드.
 * 미션은 학년으로 거르고, 미션이 없으면 "준비 중" 안내와 앞으로 열릴 활동을 보여 준다.
 */
export default function BuildingInterior({ building, profile, setProfile, onExit }: Props) {
  const interior = getInterior(building.id);
  const missions = getMissions({ buildingId: building.id, grade: profile.grade });
  const upcoming = building.activities.filter((a) => a.status === 'planned');
  const [running, setRunning] = useState<MissionDef | null>(null);
  const exitBtn = useRef<HTMLButtonElement>(null);
  const lastMissionBtn = useRef<string | null>(null);

  useEffect(() => {
    if (running) return;
    const id = lastMissionBtn.current;
    const el = id ? document.querySelector<HTMLButtonElement>(`[data-mission="${id}"]`) : null;
    (el ?? exitBtn.current)?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onExit();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit, running]);

  const doneCount = missions.filter((m) => getProgress(profile, m.id).status === 'completed').length;

  return (
    <section className="interior" style={{ ['--accent' as string]: building.themeColor }} aria-labelledby="interior-title">
      <InteriorRoom interior={interior} />

      <Hud profile={profile} />

      <div className="room-plaque">
        <h1 id="interior-title">{building.name}</h1>
        {interior.tagline && <p>{interior.tagline}</p>}
      </div>

      <div className="mission-board" aria-labelledby="board-title">
        <div className="board-head">
          <h2 id="board-title">미션 보드</h2>
          {missions.length > 0 && (
            <span className="board-count">
              {doneCount} / {missions.length} 완료
            </span>
          )}
        </div>
        <p className="board-desc">{building.description}</p>

        {missions.length > 0 ? (
          <ul className="mission-list">
            {missions.map((m) => {
              const st = getProgress(profile, m.id).status;
              return (
                <li key={m.id} className={`mission-row${st === 'completed' ? ' is-done' : ''}`}>
                  <span className="mission-state" aria-hidden="true">
                    {st === 'completed' ? '✓' : st === 'in-progress' ? '▶' : '◆'}
                  </span>
                  <div className="mission-info">
                    <div className="mission-name">
                      {m.title} <AiKindTag kind={m.aiKind} />
                    </div>
                    <div className="mission-sum">{m.summary}</div>
                    <div className="mission-meta">
                      {st === 'completed' ? (
                        <span className="mission-done-text">✓ 완료했어요</span>
                      ) : (
                        <span className="reward-inline">
                          보상: 경험치 +{m.reward.xp} · <CoinIcon /> +{m.reward.coins}
                        </span>
                      )}
                      <span>약 {m.minutes}분</span>
                      {st === 'in-progress' && <span>하다가 멈췄어요</span>}
                    </div>
                  </div>
                  <button
                    className={`btn ${st === 'completed' ? 'btn-light' : 'btn-primary'}`}
                    data-mission={m.id}
                    onClick={() => {
                      lastMissionBtn.current = m.id;
                      setRunning(m);
                    }}
                  >
                    {st === 'completed' ? '다시 하기' : st === 'in-progress' ? '이어서 하기' : '시작'}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="board-empty" role="note">
            <span aria-hidden="true">🔒</span>
            <div>
              <strong>준비 중이에요.</strong>
              <p>이 건물의 {profile.grade}학년 미션은 다음 업데이트부터 하나씩 열려요. 지금은 둘러보고 다른 건물에 가 봐요.</p>
            </div>
          </div>
        )}

        {upcoming.length > 0 && (
          <details className="board-upcoming" open={missions.length === 0}>
            <summary>곧 열릴 활동 {upcoming.length}개</summary>
            <ul>
              {upcoming.map((a) => (
                <li key={a.id}>
                  <span>🔒 {a.title}</span>
                  {a.aiKind && a.aiKind !== 'none' && <AiKindTag kind={a.aiKind} />}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <button ref={exitBtn} className="btn interior-exit" onClick={onExit}>
        ← 캠퍼스로 나가기 <kbd>Esc</kbd>
      </button>

      {running && (
        <MissionRunner
          mission={running}
          alreadyDone={getProgress(profile, running.id).status === 'completed'}
          onStart={() => setProfile((p) => (p ? startMission(p, running.id) : p))}
          onComplete={() => {
            const result = completeMission(profile, running);
            setProfile(result.profile);
            return result;
          }}
          onClose={() => setRunning(null)}
        />
      )}
    </section>
  );
}

/** 내부 그림이 있으면 그 그림, 없으면 벽·바닥 색과 소품으로 그린 방 */
function InteriorRoom({ interior }: { interior: InteriorDef }) {
  const style = {
    ['--wall' as string]: interior.wall,
    ['--floor' as string]: interior.floor,
    ['--trim' as string]: interior.trim,
    ['--light' as string]: interior.light,
  };
  // 그림이 있어도 아래에 색·소품 방을 깔아 둔다: 그림을 불러오는 동안·못 불러왔을 때 빈 화면이 되지 않게
  return (
    <div className="room" style={style} aria-hidden="true">
      <div className="room-wall" />
      <div className="room-trim" />
      <div className="room-floor" />
      {!interior.backdropSrc &&
        interior.props.map((p, i) => (
          <div
            key={i}
            className={`room-prop prop-${p.kind}`}
            style={{ left: `${p.x}%`, width: `${p.w}%`, ['--c' as string]: p.color ?? interior.trim }}
          />
        ))}
      {interior.backdropSrc && (
        <>
          <div className="room-photo-blur" style={{ backgroundImage: `url(${interior.backdropSrc})` }} />
          <div className="room-photo" style={{ backgroundImage: `url(${interior.backdropSrc})` }} />
        </>
      )}
    </div>
  );
}
