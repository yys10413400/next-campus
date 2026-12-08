import { levelFromXp } from '../config/progression';
import { saveProfile } from './profile';
import type { MissionDef, MissionProgress, MissionReward, StudentProfile } from './types';

/**
 * 미션 진행 기록과 보상 지급. 저장은 profile.ts(→ StorageAdapter)를 거친다.
 * 서버 단계(v0.4)에서는 보상 지급을 서버 함수가 검증해야 한다 (ARCHITECTURE 6절).
 */

export function getProgress(p: StudentProfile, missionId: string): MissionProgress {
  return p.missions[missionId] ?? { missionId, status: 'not-started' };
}

export function isCompleted(p: StudentProfile, missionId: string): boolean {
  return p.missions[missionId]?.status === 'completed';
}

/** 미션 시작 기록. 이미 끝낸 미션은 완료 상태를 그대로 둔다 (다시 하기). */
export function startMission(p: StudentProfile, missionId: string): StudentProfile {
  const cur = getProgress(p, missionId);
  if (cur.status === 'completed') return p;
  return saveProfile({
    ...p,
    missions: { ...p.missions, [missionId]: { ...cur, missionId, status: 'in-progress', startedAt: cur.startedAt ?? new Date().toISOString() } },
  });
}

export interface CompletionResult {
  profile: StudentProfile;
  /** 이번에 받은 보상. 이미 끝낸 미션을 다시 하면 null */
  reward: MissionReward | null;
  levelBefore: number;
  levelAfter: number;
}

/** 미션 완료 처리. 보상은 처음 완료할 때 한 번만 준다. */
export function completeMission(p: StudentProfile, mission: MissionDef): CompletionResult {
  const cur = getProgress(p, mission.id);
  const first = cur.status !== 'completed';
  const now = new Date().toISOString();
  const progress: MissionProgress = {
    ...cur,
    missionId: mission.id,
    status: 'completed',
    startedAt: cur.startedAt ?? now,
    completedAt: first ? now : cur.completedAt,
    timesCompleted: (cur.timesCompleted ?? 0) + 1,
  };
  const xp = p.xp + (first ? mission.reward.xp : 0);
  const coins = p.coins + (first ? mission.reward.coins : 0);
  const profile = saveProfile({ ...p, xp, coins, missions: { ...p.missions, [mission.id]: progress } });
  return {
    profile,
    reward: first ? mission.reward : null,
    levelBefore: levelFromXp(p.xp).level,
    levelAfter: levelFromXp(xp).level,
  };
}
