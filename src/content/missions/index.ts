import type { Grade, MissionDef } from '../../core/types';

/**
 * 미션 콘텐츠 등록소.
 * 미션은 게임 엔진 코드에 쓰지 않고, 건물별 파일(예: ai-lab.ts)로 나눠 여기에 모은다.
 * v0.1 에서는 실제 미션이 없다. 아래 EXAMPLE 은 형식 안내용이며 등록되지 않는다.
 */

export const EXAMPLE_MISSION: MissionDef = {
  id: 'coding-lab.sample-loop',
  buildingId: 'coding-lab',
  grades: [4, 5, 6],
  title: '(예시) 반복문으로 로봇 움직이기',
  summary: '같은 명령을 여러 번 쓰지 않고 반복 블록으로 줄여 봐요.',
  steps: ['로봇이 가야 할 길을 살펴봐요.', '반복 블록을 끌어다 놓아요.', '실행 버튼을 눌러 확인해요.'],
  reward: { xp: 30, coins: 10 },
  runner: { type: 'module', moduleId: 'blocks-sample' },
};

const REGISTRY: MissionDef[] = [
  // ...import 해서 여기에 추가: ...AI_LAB_MISSIONS, ...CODING_LAB_MISSIONS
];

export function getMissions(filter?: { buildingId?: string; grade?: Grade }): MissionDef[] {
  return REGISTRY.filter(
    (m) => (!filter?.buildingId || m.buildingId === filter.buildingId) && (!filter?.grade || m.grades.includes(filter.grade)),
  );
}
