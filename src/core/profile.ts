import { DEFAULT_AVATAR_ID, isAvatarId } from '../config/characters';
import { NICKNAME_RULES } from '../config/grades';
import { STARTING_WALLET } from '../config/progression';
import { storage } from './storage/localStorageAdapter';
import type { Grade, StudentProfile, Vec2 } from './types';

const KEY = 'profile';
/**
 * 저장 형식 버전.
 * 1 → 2 (2026-12-08): 아바타 목록이 임시 도형 3종에서 그림 아바타 6종으로 바뀜.
 *   v1 의 avatarId(avatar-02·03 = 임시 도형)는 같은 id 의 새 그림과 다른 캐릭터라, 모두 기본 아바타로 옮긴다.
 * 2 → 3 (2026-12-08): 미션 진행 기록 `missions` 추가 (빈 기록으로 시작).
 */
export const PROFILE_SCHEMA_VERSION = 3;

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function validateNickname(raw: string): string | null {
  const name = raw.trim();
  if (name.length < NICKNAME_RULES.minLength) return `별명은 ${NICKNAME_RULES.minLength}글자 이상이어야 해요.`;
  if (name.length > NICKNAME_RULES.maxLength) return `별명은 ${NICKNAME_RULES.maxLength}글자까지 쓸 수 있어요.`;
  if (!NICKNAME_RULES.pattern.test(name)) return '한글, 영어, 숫자만 쓸 수 있어요.';
  return null;
}

export function createProfile(input: { nickname: string; grade: Grade; avatarId?: string }): StudentProfile {
  const now = new Date().toISOString();
  return {
    schemaVersion: PROFILE_SCHEMA_VERSION,
    id: newId(),
    nickname: input.nickname.trim(),
    grade: input.grade,
    avatarId: input.avatarId ?? DEFAULT_AVATAR_ID,
    xp: STARTING_WALLET.xp,
    coins: STARTING_WALLET.coins,
    classCode: null,
    visitedBuildings: [],
    missions: {},
    lastPosition: null,
    createdAt: now,
    updatedAt: now,
  };
}

/** 저장된 프로필을 읽는다. 형식이 맞지 않으면 null (새로 만들게 함). */
export function loadProfile(): StudentProfile | null {
  const p = storage.get<StudentProfile>(KEY);
  if (!p || typeof p !== 'object') return null;
  const cur = p.schemaVersion === PROFILE_SCHEMA_VERSION ? p : migrate(p);
  if (!cur || typeof cur.nickname !== 'string' || ![4, 5, 6].includes(cur.grade)) return null;
  // 미션 기록이 깨져 있으면 빈 기록으로, 목록에서 빠진 캐릭터를 쓰던 프로필은 기본 아바타로
  const missionsOk = !!cur.missions && typeof cur.missions === 'object';
  const avatarOk = isAvatarId(cur.avatarId);
  if (missionsOk && avatarOk) return cur;
  return saveProfile({ ...cur, missions: missionsOk ? cur.missions : {}, avatarId: avatarOk ? cur.avatarId : DEFAULT_AVATAR_ID });
}

/** 저장 형식이 바뀌면 여기서 옛 데이터를 새 형식으로 바꾼다. 바꾼 결과는 바로 저장한다. */
function migrate(old: StudentProfile): StudentProfile | null {
  let p = old;
  if (p.schemaVersion === 1) {
    p = { ...p, schemaVersion: 2, avatarId: DEFAULT_AVATAR_ID };
  }
  if (p.schemaVersion === 2) {
    p = { ...p, schemaVersion: 3, missions: {} };
  }
  if (p.schemaVersion !== PROFILE_SCHEMA_VERSION) return null;
  return saveProfile(p);
}

export function saveProfile(p: StudentProfile): StudentProfile {
  const next = { ...p, updatedAt: new Date().toISOString() };
  storage.set(KEY, next);
  return next;
}

export function updateProfile(p: StudentProfile, patch: Partial<StudentProfile>): StudentProfile {
  return saveProfile({ ...p, ...patch });
}

export function markVisited(p: StudentProfile, buildingId: string): StudentProfile {
  if (p.visitedBuildings.includes(buildingId)) return p;
  return saveProfile({ ...p, visitedBuildings: [...p.visitedBuildings, buildingId] });
}

export function savePosition(p: StudentProfile, pos: Vec2): StudentProfile {
  return saveProfile({ ...p, lastPosition: { x: Math.round(pos.x), y: Math.round(pos.y) } });
}

/** 이 기기에 저장된 넥스트 캠퍼스 데이터를 모두 지운다. */
export function resetAllLocalData(): void {
  storage.clearAll();
}
