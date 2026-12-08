import type { Grade, MissionDef } from '../../core/types';
import { AI_LAB_MISSIONS } from './ai-lab';
import { CHALLENGE_CENTER_MISSIONS } from './challenge-center';
import { CODING_LAB_MISSIONS } from './coding-lab';
import { DESIGN_STUDIO_MISSIONS } from './design-studio';
import { MEDIA_CENTER_MISSIONS } from './media-center';

/**
 * 미션 콘텐츠 등록소.
 * 미션은 게임 엔진 코드에 쓰지 않고, 건물별 파일(예: coding-lab.ts)로 나눠 여기에 모은다.
 * 새 미션 추가 방법은 docs/MISSIONS.md 참고. 아래 EXAMPLE 은 형식 안내용이며 등록되지 않는다.
 */

export const EXAMPLE_MISSION: MissionDef = {
  id: 'ai-lab.sample',
  buildingId: 'ai-lab',
  grades: [5, 6],
  title: '(예시) 미션 제목',
  summary: '미션 목록에 보이는 한 줄 소개예요.',
  aiKind: 'rule-sim',
  minutes: 5,
  goals: ['이 미션에서 배우는 것 1', '배우는 것 2'],
  steps: [
    { kind: 'explain', title: '설명 제목', body: ['한 문단에 한 가지 안내만 써요.'] },
    {
      kind: 'choice',
      title: '퀴즈 제목',
      question: '질문을 써요.',
      options: [{ text: '정답', correct: true }, { text: '오답', feedback: '다음 생각을 돕는 말' }],
      explain: '정답을 고른 뒤 보여 줄 설명',
    },
  ],
  outro: '완료 화면의 마무리 한마디',
  reward: { xp: 30, coins: 10 },
  runner: { type: 'steps' },
};

const REGISTRY: MissionDef[] = [...AI_LAB_MISSIONS, ...CODING_LAB_MISSIONS, ...MEDIA_CENTER_MISSIONS, ...CHALLENGE_CENTER_MISSIONS, ...DESIGN_STUDIO_MISSIONS];

export function getMissions(filter?: { buildingId?: string; grade?: Grade }): MissionDef[] {
  return REGISTRY.filter(
    (m) => (!filter?.buildingId || m.buildingId === filter.buildingId) && (!filter?.grade || m.grades.includes(filter.grade)),
  );
}

export function getMission(id: string): MissionDef | undefined {
  return REGISTRY.find((m) => m.id === id);
}
