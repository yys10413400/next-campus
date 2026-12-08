import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type Phaser from 'phaser';
import { getBuilding } from '../../config/buildings';
import { AVATARS } from '../../config/characters';
import { CAMPUS_MAP } from '../../config/map';
import { bus, touchInput, type InteractTarget } from '../../core/events';
import { markVisited, savePosition, updateProfile } from '../../core/profile';
import type { StudentProfile } from '../../core/types';
import AvatarPreview from '../common/AvatarPreview';
import ConfirmDialog from '../common/ConfirmDialog';
import Hud from '../hud/Hud';
import InteractButton from '../hud/InteractButton';
import NpcDialog from '../hud/NpcDialog';
import VirtualJoystick from '../hud/VirtualJoystick';
import BuildingInterior from './BuildingInterior';

interface Props {
  profile: StudentProfile;
  setProfile: Dispatch<SetStateAction<StudentProfile | null>>;
  onExitToTitle: () => void;
  onReset: () => void;
}

const isTouchDevice = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

export default function CampusScreen({ profile, setProfile, onExitToTitle, onReset }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [target, setTarget] = useState<InteractTarget | null>(null);
  const [buildingId, setBuildingId] = useState<string | null>(null);
  const [npcTalk, setNpcTalk] = useState<{ id: string; line: number } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showJoystick, setShowJoystick] = useState(isTouchDevice);

  const overlayOpen = buildingId !== null || npcTalk !== null || menuOpen || confirmReset;

  // 게임 생성/파괴 — 처음 마운트될 때의 아바타·위치로 시작한다.
  const initial = useRef({ avatarId: profile.avatarId, start: profile.lastPosition });
  useEffect(() => {
    let game: Phaser.Game | null = null;
    let cancelled = false;
    const offReady = bus.on('game:ready', () => setReady(true));
    import('../../game/createGame')
      .then(({ createGame }) => {
        if (cancelled || !host.current) return;
        game = createGame(host.current, initial.current);
      })
      .catch((e) => {
        console.error(e);
        setLoadError('캠퍼스를 불러오지 못했어요. 페이지를 새로고침해 주세요.');
      });
    return () => {
      cancelled = true;
      offReady();
      game?.destroy(true);
      touchInput.active = false;
    };
  }, []);

  // 게임 → UI 이벤트
  const activate = useCallback(
    (t: InteractTarget | null) => {
      if (!t) return;
      if (t.kind === 'building') {
        const b = getBuilding(t.id);
        if (!b?.enabled) return;
        setBuildingId(t.id);
        setProfile((p) => (p ? markVisited(p, t.id) : p));
      } else {
        setNpcTalk({ id: t.id, line: 0 });
      }
    },
    [setProfile],
  );

  const overlayRef = useRef(overlayOpen);
  overlayRef.current = overlayOpen;
  useEffect(() => {
    const offs = [
      bus.on('interact:target', setTarget),
      bus.on('interact:key', (t) => {
        if (!overlayRef.current) activate(t);
      }),
      bus.on('player:position', (pos) => setProfile((p) => (p ? savePosition(p, pos) : p))),
    ];
    return () => offs.forEach((off) => off());
  }, [activate, setProfile]);

  // 팝업이 열려 있으면 캐릭터 이동 금지
  useEffect(() => {
    bus.emit('input:lock', overlayOpen);
  }, [overlayOpen, ready]);

  // 건물 안(캠퍼스가 완전히 가려짐)에서는 게임 그리기를 멈춘다
  const inBuilding = buildingId !== null;
  useEffect(() => {
    bus.emit('game:pause', inBuilding);
  }, [inBuilding, ready]);

  // 터치가 감지되면 조이스틱 표시
  useEffect(() => {
    const onTouch = () => setShowJoystick(true);
    window.addEventListener('touchstart', onTouch, { once: true, passive: true });
    return () => window.removeEventListener('touchstart', onTouch);
  }, []);

  // Esc: 메뉴 열고 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || buildingId || confirmReset) return;
      if (npcTalk) setNpcTalk(null);
      else setMenuOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buildingId, npcTalk, confirmReset]);

  const exitBuilding = useCallback(() => {
    setBuildingId((id) => {
      if (id) bus.emit('building:exit', { buildingId: id });
      return null;
    });
  }, []);

  const npc = npcTalk ? CAMPUS_MAP.npcs.find((n) => n.id === npcTalk.id) : null;
  const building = buildingId ? getBuilding(buildingId) : null;

  return (
    <div className="campus-root">
      <div ref={host} className="game-host" />

      {!ready && <div className="loading-veil">{loadError ?? '캠퍼스로 이동하는 중…'}</div>}

      <Hud profile={profile} onMenu={() => setMenuOpen(true)} />
      <div className="panel hud-location">{CAMPUS_MAP.name}</div>

      {!showJoystick && (
        <div className="panel hud-help">
          <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> 또는 방향키로 이동 · <kbd>E</kbd> 상호작용 · <kbd>Esc</kbd> 메뉴
        </div>
      )}

      {showJoystick && !building && <VirtualJoystick disabled={overlayOpen} />}

      {target && !overlayOpen && <InteractButton target={target} onPress={() => activate(target)} />}

      {npc && npcTalk && (
        <NpcDialog
          npc={npc}
          line={npcTalk.line}
          onNext={() => setNpcTalk(npcTalk.line + 1 < npc.dialogue.length ? { ...npcTalk, line: npcTalk.line + 1 } : null)}
        />
      )}

      {building && <BuildingInterior building={building} profile={profile} setProfile={setProfile} onExit={exitBuilding} />}

      {menuOpen && !confirmReset && (
        <div className="modal-backdrop">
          <div className="panel modal" role="dialog" aria-modal="true" aria-labelledby="menu-title">
            <h2 id="menu-title">메뉴</h2>
            <p>캐릭터 바꾸기</p>
            <div className="modal-actions" style={{ justifyContent: 'flex-start', marginBottom: 24 }}>
              {AVATARS.map((a) => (
                <button
                  key={a.id}
                  className="btn btn-light"
                  aria-pressed={profile.avatarId === a.id}
                  aria-label={`${a.name}${profile.avatarId === a.id ? ' (사용 중)' : ''}`}
                  style={{ height: 'auto', padding: 6, borderColor: profile.avatarId === a.id ? 'var(--c-teal-500)' : undefined, borderWidth: 3 }}
                  onClick={() => {
                    setProfile((p) => (p ? updateProfile(p, { avatarId: a.id }) : p));
                    bus.emit('avatar:change', { avatarId: a.id });
                  }}
                >
                  <AvatarPreview avatar={a} scale={0.9} />
                </button>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setConfirmReset(true)}>
                저장 데이터 초기화
              </button>
              <button className="btn btn-ghost" onClick={onExitToTitle}>
                처음 화면으로
              </button>
              <button className="btn btn-primary" onClick={() => setMenuOpen(false)} autoFocus>
                계속하기
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmReset && (
        <ConfirmDialog
          title="저장 데이터를 모두 지울까요?"
          message="이 기기에 저장된 별명, 학년, 레벨, 코인, 위치 기록이 모두 지워지고 되돌릴 수 없어요."
          confirmLabel="모두 지우기"
          danger
          onCancel={() => setConfirmReset(false)}
          onConfirm={onReset}
        />
      )}
    </div>
  );
}
