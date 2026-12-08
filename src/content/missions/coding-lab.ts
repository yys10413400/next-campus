import type { MissionDef, RobotGrid } from '../../core/types';

/**
 * 코딩 연구소 미션. 데이터만 쓴다 — 화면은 ui/missions 가 단계 종류(kind)에 맞춰 그린다.
 * 격자 좌표: 왼쪽 위 칸 = (0, 0), 오른쪽으로 x, 아래로 y.
 */

/** 미리 보기용 곧은 길 (5칸) */
const STRAIGHT_5: RobotGrid = {
  cols: 6,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 5, y: 1 },
  walls: [{ x: 2, y: 0 }, { x: 4, y: 2 }],
};

/** 직접 해 보기 곧은 길 (6칸) */
const STRAIGHT_6: RobotGrid = {
  cols: 7,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 6, y: 1 },
  walls: [{ x: 1, y: 0 }, { x: 3, y: 2 }, { x: 5, y: 0 }],
};

/** 계단 길: (앞으로 → 왼쪽 돌기 → 앞으로 → 오른쪽 돌기) × 3 */
const STAIRS: RobotGrid = {
  cols: 5,
  rows: 5,
  start: { x: 0, y: 4, dir: 'right' },
  goal: { x: 3, y: 1 },
  walls: [
    { x: 2, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4 },
    { x: 3, y: 3 }, { x: 4, y: 3 },
    { x: 4, y: 2 },
  ],
};

export const CODING_LAB_MISSIONS: MissionDef[] = [
  {
    id: 'coding-lab.loop-robot',
    buildingId: 'coding-lab',
    grades: [4, 5, 6],
    title: '반복문으로 로봇 길 찾기',
    summary: '같은 명령을 여러 번 쓰지 않고, 반복 블록으로 로봇을 깃발까지 보내요.',
    aiKind: 'rule-sim',
    minutes: 10,
    goals: [
      '같은 명령이 되풀이될 때 반복 블록으로 짧게 줄여요.',
      '길에서 되풀이되는 묶음(규칙)을 찾아요.',
      '로봇을 실행해 보고, 틀리면 고쳐서 다시 해 봐요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '로봇 ‘코디’를 만나요',
        body: [
          '로봇 코디는 명령 블록을 받은 순서대로 움직여요.',
          '▶ 앞으로: 보고 있는 쪽으로 한 칸 가요. ↰ 왼쪽으로 돌기, ↱ 오른쪽으로 돌기: 그 자리에서 방향만 바꿔요.',
          '목표는 깃발 칸에 딱 멈추는 거예요. 바위가 있는 칸이나 바닥 밖으로는 갈 수 없어요.',
        ],
        visual: { kind: 'robot-grid', grid: STRAIGHT_5 },
      },
      {
        kind: 'choice',
        title: '같은 명령이 계속될 때',
        question: '깃발까지 가려면 ‘▶ 앞으로’를 5번 해야 해요. 더 짧고 실수가 적은 방법은 무엇일까요?',
        visual: { kind: 'robot-grid', grid: STRAIGHT_5 },
        options: [
          {
            text: '▶ 앞으로  ▶ 앞으로  ▶ 앞으로  ▶ 앞으로  ▶ 앞으로',
            feedback: '깃발에 가긴 하지만 블록이 5개나 돼요. 길이 100칸이면 100개를 써야 해요.',
          },
          { text: '🔁 5번 반복 [ ▶ 앞으로 ]', correct: true },
          { text: '🔁 2번 반복 [ ▶ 앞으로 ]', feedback: '2번만 반복하면 2칸만 가요. 깃발까지 몇 칸인지 세어 봐요.' },
        ],
        explain: '맞아요! 같은 명령이 여러 번 이어지면 ‘반복’ 블록 하나로 묶을 수 있어요. 이것을 반복문이라고 해요.',
      },
      {
        kind: 'robot-loop',
        title: '직접 해 봐요: 곧은 길',
        question: '명령 블록을 눌러 반복 상자에 넣고, 몇 번 반복할지 정한 뒤 ‘실행’을 눌러요.',
        grid: STRAIGHT_6,
        blocks: ['forward', 'left', 'right'],
        maxBody: 2,
        maxRepeat: 9,
        hint: '깃발까지 몇 칸인지 세어 보고, 그 수만큼 ‘▶ 앞으로’를 반복해요.',
        explain: '반복 블록 하나로 여섯 칸을 갔어요! 블록 6개 대신 1개만 썼어요.',
      },
      {
        kind: 'explain',
        title: '되풀이되는 묶음 찾기',
        body: [
          '이번 길은 계단 모양이에요. ‘▶ 앞으로’만 반복해서는 갈 수 없어요.',
          '하지만 잘 보면 ‘한 칸 가고, 한 칸 올라가기’가 계속 되풀이돼요.',
          '되풀이되는 한 묶음을 찾아 반복 상자 안에 넣으면 돼요. 이렇게 규칙을 찾는 것도 코딩에서 아주 중요한 힘이에요.',
        ],
        visual: { kind: 'robot-grid', grid: STAIRS },
      },
      {
        kind: 'robot-loop',
        title: '직접 해 봐요: 계단 길',
        question: '한 계단을 오르는 명령 묶음을 반복 상자에 넣고, 계단 수만큼 반복해요.',
        grid: STAIRS,
        blocks: ['forward', 'left', 'right'],
        maxBody: 4,
        maxRepeat: 6,
        hint: '한 계단 = ‘▶ 앞으로 → ↰ 왼쪽으로 돌기 → ▶ 앞으로 → ↱ 오른쪽으로 돌기’ 예요. 계단이 몇 개인지 세어 봐요.',
        explain: '명령 4개짜리 묶음을 3번 반복해서 12개의 명령을 한 번에 해냈어요!',
      },
      {
        kind: 'choice',
        title: '정리해요',
        question: '반복문에 대해 바르게 말한 친구는 누구일까요?',
        options: [
          { text: '민: 반복문을 쓰면 로봇이 더 빨리 달려요.', feedback: '로봇의 빠르기는 그대로예요. 달라지는 것은 명령을 쓰는 길이예요.' },
          { text: '하늘: 되풀이되는 명령을 한 번만 쓰고, 몇 번 할지 정하면 돼요.', correct: true },
          { text: '준: 반복 상자 안에는 명령을 하나만 넣을 수 있어요.', feedback: '계단 길에서는 명령 4개를 한 묶음으로 넣었지요?' },
        ],
        explain: '맞아요. 반복문은 되풀이되는 묶음을 한 번만 쓰고 몇 번 할지 정하는 방법이에요. 게임, 애니메이션, 로봇처럼 많은 프로그램이 반복문을 써요.',
      },
    ],
    outro: '반복문 마스터! 다음에 같은 일이 여러 번 되풀이되는 걸 보면 “반복으로 줄일 수 있을까?” 하고 떠올려 봐요.',
    reward: { xp: 60, coins: 20 },
    runner: { type: 'steps' },
  },
];
