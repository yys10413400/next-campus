import type { MissionDef, MissionStep, RobotGrid } from '../../core/types';

/**
 * 코딩 연구소 미션. 데이터만 쓴다 — 화면은 ui/missions 가 단계 종류(kind)에 맞춰 그린다.
 * 격자 좌표: 왼쪽 위 칸 = (0, 0), 오른쪽으로 x, 아래로 y.
 * 'random' 단계는 시작할 때마다 여러 문제 중 하나를 뽑는다 — 다시 해도 다른 길이 나온다.
 * 새 격자를 넣으면 정답 묶음으로 실제로 깃발에 가는지 꼭 확인한다 (docs/MISSIONS.md 3절).
 */

/* ── 곧은 길 ─────────────────────────────────────────── */

/** 미리 보기용 곧은 길 (5칸, 오른쪽) */
const STRAIGHT_5: RobotGrid = {
  cols: 6,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 5, y: 1 },
  walls: [{ x: 2, y: 0 }, { x: 4, y: 2 }],
};

/** 4칸, 오른쪽 */
const STRAIGHT_4: RobotGrid = {
  cols: 5,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 4, y: 1 },
  walls: [{ x: 1, y: 2 }, { x: 3, y: 0 }],
};

/** 4칸, 아래로 */
const DOWN_4: RobotGrid = {
  cols: 3,
  rows: 5,
  start: { x: 1, y: 0, dir: 'down' },
  goal: { x: 1, y: 4 },
  walls: [{ x: 0, y: 1 }, { x: 2, y: 3 }],
};

/** 7칸, 오른쪽 */
const STRAIGHT_7: RobotGrid = {
  cols: 8,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 7, y: 1 },
  walls: [{ x: 2, y: 2 }, { x: 4, y: 0 }, { x: 6, y: 2 }],
};

/** 직접 해 보기: 6칸, 오른쪽 */
const STRAIGHT_6: RobotGrid = {
  cols: 7,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 6, y: 1 },
  walls: [{ x: 1, y: 0 }, { x: 3, y: 2 }, { x: 5, y: 0 }],
};

/** 직접 해 보기: 5칸, 위로 */
const UP_5: RobotGrid = {
  cols: 3,
  rows: 6,
  start: { x: 1, y: 5, dir: 'up' },
  goal: { x: 1, y: 0 },
  walls: [{ x: 0, y: 3 }, { x: 2, y: 1 }, { x: 2, y: 4 }],
};

/** 직접 해 보기: 7칸, 왼쪽 */
const LEFT_7: RobotGrid = {
  cols: 8,
  rows: 3,
  start: { x: 7, y: 1, dir: 'left' },
  goal: { x: 0, y: 1 },
  walls: [{ x: 6, y: 0 }, { x: 4, y: 2 }, { x: 2, y: 0 }, { x: 1, y: 2 }],
};

/* ── 계단 길 ─────────────────────────────────────────── */

/** 올라가는 계단: (앞으로 → 왼쪽 돌기 → 앞으로 → 오른쪽 돌기) × 3 */
const STAIRS_UP: RobotGrid = {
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

/** 내려가는 계단: (앞으로 → 오른쪽 돌기 → 앞으로 → 왼쪽 돌기) × 3 */
const STAIRS_DOWN: RobotGrid = {
  cols: 5,
  rows: 5,
  start: { x: 0, y: 0, dir: 'right' },
  goal: { x: 3, y: 3 },
  walls: [
    { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 },
    { x: 3, y: 1 }, { x: 4, y: 1 },
    { x: 4, y: 2 },
  ],
};

/** 높은 계단 4개: (앞으로 → 왼쪽 돌기 → 앞으로 → 오른쪽 돌기) × 4 */
const STAIRS_UP_4: RobotGrid = {
  cols: 6,
  rows: 6,
  start: { x: 0, y: 5, dir: 'right' },
  goal: { x: 4, y: 1 },
  walls: [
    { x: 2, y: 5 }, { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 5, y: 5 },
    { x: 3, y: 4 }, { x: 4, y: 4 }, { x: 5, y: 4 },
    { x: 4, y: 3 }, { x: 5, y: 3 },
    { x: 5, y: 2 },
  ],
};

/** 넓은 계단: (앞으로 → 앞으로 → 왼쪽 돌기 → 앞으로 → 오른쪽 돌기) × 3 */
const STAIRS_WIDE: RobotGrid = {
  cols: 7,
  rows: 5,
  start: { x: 0, y: 4, dir: 'right' },
  goal: { x: 6, y: 1 },
  walls: [
    { x: 3, y: 4 }, { x: 4, y: 4 }, { x: 5, y: 4 }, { x: 6, y: 4 },
    { x: 5, y: 3 }, { x: 6, y: 3 },
  ],
};

/* ── 문제 만들기 도우미 ─────────────────────────────── */

const DIR_WORD = { right: '오른', left: '왼', up: '위', down: '아래' } as const;

/** 곧은 길 퀴즈: n 칸 앞으로 가야 하는 길. tooFew 는 모자란 반복 횟수 보기 */
function lineChoice(grid: RobotGrid, n: number, tooFew: number): MissionStep {
  return {
    kind: 'choice',
    title: '같은 명령이 계속될 때',
    question: `깃발까지 가려면 ‘▶ 앞으로’를 ${n}번 해야 해요. 더 짧고 실수가 적은 방법은 무엇일까요?`,
    visual: { kind: 'robot-grid', grid },
    options: [
      {
        text: Array(n).fill('▶ 앞으로').join('  '),
        feedback: `깃발에 가긴 하지만 블록이 ${n}개나 돼요. 길이 100칸이면 100개를 써야 해요.`,
      },
      { text: `🔁 ${n}번 반복 [ ▶ 앞으로 ]`, correct: true },
      { text: `🔁 ${tooFew}번 반복 [ ▶ 앞으로 ]`, feedback: `${tooFew}번만 반복하면 ${tooFew}칸만 가요. 깃발까지 몇 칸인지 세어 봐요.` },
      { text: `🔁 ${n}번 반복 [ ↱ 오른쪽으로 돌기 ]`, feedback: '돌기만 하면 제자리에서 빙글빙글 돌아요. 앞으로 가는 블록이 필요해요.' },
    ],
    explain: '맞아요! 같은 명령이 여러 번 이어지면 ‘반복’ 블록 하나로 묶을 수 있어요. 이것을 반복문이라고 해요.',
  };
}

/** 곧은 길 직접 해 보기 */
function lineTry(grid: RobotGrid, n: number): MissionStep {
  return {
    kind: 'robot-loop',
    title: '직접 해 봐요: 곧은 길',
    question: `로봇이 ${DIR_WORD[grid.start.dir]}쪽을 보고 있어요. 명령 블록을 눌러 반복 상자에 넣고, 몇 번 반복할지 정한 뒤 ‘실행’을 눌러요.`,
    grid,
    blocks: ['forward', 'left', 'right'],
    maxBody: 2,
    maxRepeat: 9,
    hint: '깃발까지 몇 칸인지 세어 보고, 그 수만큼 ‘▶ 앞으로’를 반복해요.',
    explain: `반복 블록 하나로 ${n}칸을 갔어요! 블록 ${n}개 대신 1개만 썼어요.`,
  };
}

/** 계단 설명 + 직접 해 보기 (한 묶음으로 뽑힌다) */
function stairs(o: {
  grid: RobotGrid;
  shape: string;
  unit: string;
  body: string;
  count: number;
  maxBody: number;
}): MissionStep[] {
  const per = o.body.split('→').length;
  return [
    {
      kind: 'explain',
      title: '되풀이되는 묶음 찾기',
      body: [
        `이번 길은 ${o.shape} 모양이에요. ‘▶ 앞으로’만 반복해서는 갈 수 없어요.`,
        `하지만 잘 보면 ‘${o.unit}’가 계속 되풀이돼요.`,
        '되풀이되는 한 묶음을 찾아 반복 상자 안에 넣으면 돼요. 이렇게 규칙을 찾는 것도 코딩에서 아주 중요한 힘이에요.',
      ],
      visual: { kind: 'robot-grid', grid: o.grid },
    },
    {
      kind: 'robot-loop',
      title: '직접 해 봐요: 계단 길',
      question: '한 계단을 지나는 명령 묶음을 반복 상자에 넣고, 계단 수만큼 반복해요.',
      grid: o.grid,
      blocks: ['forward', 'left', 'right'],
      maxBody: o.maxBody,
      maxRepeat: 6,
      hint: `한 계단 = ‘${o.body}’ 예요. 계단이 몇 개인지 세어 봐요.`,
      explain: `명령 ${per}개짜리 묶음을 ${o.count}번 반복해서 ${per * o.count}개의 명령을 한 번에 해냈어요!`,
    },
  ];
}

const FORWARD_UP = '▶ 앞으로 → ↰ 왼쪽으로 돌기 → ▶ 앞으로 → ↱ 오른쪽으로 돌기';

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
        kind: 'random',
        variants: [
          [lineChoice(STRAIGHT_5, 5, 2)],
          [lineChoice(STRAIGHT_4, 4, 3)],
          [lineChoice(DOWN_4, 4, 2)],
          [lineChoice(STRAIGHT_7, 7, 5)],
        ],
      },
      {
        kind: 'random',
        variants: [[lineTry(STRAIGHT_6, 6)], [lineTry(UP_5, 5)], [lineTry(LEFT_7, 7)]],
      },
      {
        kind: 'random',
        variants: [
          stairs({ grid: STAIRS_UP, shape: '올라가는 계단', unit: '한 칸 가고, 한 칸 올라가기', body: FORWARD_UP, count: 3, maxBody: 4 }),
          stairs({
            grid: STAIRS_DOWN,
            shape: '내려가는 계단',
            unit: '한 칸 가고, 한 칸 내려가기',
            body: '▶ 앞으로 → ↱ 오른쪽으로 돌기 → ▶ 앞으로 → ↰ 왼쪽으로 돌기',
            count: 3,
            maxBody: 4,
          }),
          stairs({ grid: STAIRS_UP_4, shape: '높은 계단', unit: '한 칸 가고, 한 칸 올라가기', body: FORWARD_UP, count: 4, maxBody: 4 }),
          stairs({
            grid: STAIRS_WIDE,
            shape: '넓은 계단',
            unit: '두 칸 가고, 한 칸 올라가기',
            body: '▶ 앞으로 → ▶ 앞으로 → ↰ 왼쪽으로 돌기 → ▶ 앞으로 → ↱ 오른쪽으로 돌기',
            count: 3,
            maxBody: 5,
          }),
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '정리해요',
              question: '반복문에 대해 바르게 말한 친구는 누구일까요?',
              options: [
                { text: '민: 반복문을 쓰면 로봇이 더 빨리 달려요.', feedback: '로봇의 빠르기는 그대로예요. 달라지는 것은 명령을 쓰는 길이예요.' },
                { text: '하늘: 되풀이되는 명령을 한 번만 쓰고, 몇 번 할지 정하면 돼요.', correct: true },
                { text: '준: 반복 상자 안에는 명령을 하나만 넣을 수 있어요.', feedback: '계단 길에서는 명령 여러 개를 한 묶음으로 넣었지요?' },
              ],
              explain: '맞아요. 반복문은 되풀이되는 묶음을 한 번만 쓰고 몇 번 할지 정하는 방법이에요. 게임, 애니메이션, 로봇처럼 많은 프로그램이 반복문을 써요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '정리해요',
              question: '다음 중 반복문을 쓰기 가장 알맞은 일은 무엇일까요?',
              options: [
                { text: '운동장 트랙을 똑같이 10바퀴 돌기', correct: true },
                { text: '아침에 일어나서 한 번 기지개 켜기', feedback: '한 번만 하는 일은 반복할 필요가 없어요.' },
                { text: '오늘 점심 메뉴 하나 고르기', feedback: '고르는 일은 한 번이면 끝나요. 같은 일이 여러 번 되풀이되는 것을 찾아봐요.' },
              ],
              explain: '맞아요. ‘트랙 한 바퀴 돌기’를 10번 반복하면 돼요. 같은 일이 여러 번 되풀이될 때 반복문이 딱 맞아요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '정리해요',
              question: '로봇이 ‘🔁 4번 반복 [ ▶ 앞으로  ↱ 오른쪽으로 돌기 ]’를 실행하면 어떻게 될까요?',
              options: [
                { text: '네모 모양으로 한 바퀴 돌아서 처음 자리로 돌아와요.', correct: true },
                { text: '앞으로 4칸 곧게 가요.', feedback: '한 칸 갈 때마다 오른쪽으로 돌아요. 방향이 바뀌는 걸 생각해 봐요.' },
                { text: '제자리에서 4번 돌기만 해요.', feedback: '묶음 안에 ‘▶ 앞으로’도 있어요. 돌기 전에 한 칸씩 가요.' },
              ],
              explain: '맞아요! 한 칸 가고 오른쪽으로 돌기를 4번 하면 작은 네모를 그리며 제자리로 와요. 묶음 안의 명령은 차례대로 모두 되풀이돼요.',
            },
          ],
        ],
      },
    ],
    outro: '반복문 마스터! 다음에 같은 일이 여러 번 되풀이되는 걸 보면 “반복으로 줄일 수 있을까?” 하고 떠올려 봐요.',
    reward: { xp: 60, coins: 20 },
    runner: { type: 'steps' },
  },
];
