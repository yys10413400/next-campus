import type { MissionDef, MissionStep, RobotCommand, RobotDir, RobotGrid } from '../../core/types';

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

/* ── 디버깅 미션용 격자 ─────────────────────────────── */

/** 순서 버그 1: 두 칸 가고 왼쪽으로 돌아 두 칸 (정답 F F L F F) */
const BUG_TURN: RobotGrid = {
  cols: 4,
  rows: 4,
  start: { x: 0, y: 3, dir: 'right' },
  goal: { x: 2, y: 1 },
  walls: [{ x: 0, y: 1 }, { x: 3, y: 2 }, { x: 1, y: 0 }],
};

/** 순서 버그 2: 세 칸 가고 오른쪽으로 돌아 두 칸 (정답 F F F R F F) */
const BUG_EARLY: RobotGrid = {
  cols: 5,
  rows: 3,
  start: { x: 0, y: 0, dir: 'right' },
  goal: { x: 3, y: 2 },
  walls: [{ x: 1, y: 2 }, { x: 4, y: 1 }],
};

/** 순서 버그 3: 위로 세 칸, 오른쪽으로 두 칸 (정답 F F F R F F) */
const BUG_MISSING: RobotGrid = {
  cols: 3,
  rows: 4,
  start: { x: 0, y: 3, dir: 'up' },
  goal: { x: 2, y: 0 },
  walls: [{ x: 2, y: 2 }, { x: 1, y: 2 }],
};

/** 반복 버그: 깃발이 길 가운데 있는 곧은 길 (4칸) */
const BUG_PASS: RobotGrid = {
  cols: 8,
  rows: 3,
  start: { x: 0, y: 1, dir: 'right' },
  goal: { x: 4, y: 1 },
  walls: [{ x: 2, y: 0 }, { x: 6, y: 2 }],
};

/** 디버깅: 프로그램을 보고 틀린 곳 찾기 (반복 없음) */
function findBug(grid: RobotGrid, program: RobotCommand[], happens: string, right: string, wrong: [string, string][], explain: string): MissionStep {
  return {
    kind: 'choice',
    title: '버그를 찾아요',
    question: `이 프로그램을 실행했더니 ${happens} 어디를 고쳐야 할까요?`,
    visual: { kind: 'robot-code', grid, program },
    options: [{ text: right, correct: true }, ...wrong.map(([text, feedback]) => ({ text, feedback }))],
    explain,
  };
}

/** 디버깅: 반복 프로그램의 버그를 찾고 → 직접 고쳐 실행 (한 묶음) */
function fixLoop(o: {
  grid: RobotGrid;
  body: RobotCommand[];
  repeat: number;
  happens: string;
  right: string;
  wrong: [string, string][];
  why: string;
  maxBody: number;
  hint: string;
}): MissionStep[] {
  return [
    {
      kind: 'choice',
      title: '반복 속 버그 찾기',
      question: `이 반복 프로그램을 실행했더니 ${o.happens} 무엇이 문제일까요?`,
      visual: { kind: 'robot-code', grid: o.grid, program: o.body, repeat: o.repeat },
      options: [{ text: o.right, correct: true }, ...o.wrong.map(([text, feedback]) => ({ text, feedback }))],
      explain: o.why,
    },
    {
      kind: 'robot-loop',
      title: '고쳐서 다시 실행해요',
      question: '찾은 버그를 고쳐 반복 프로그램을 다시 만들고 ‘실행’을 눌러 깃발까지 보내요.',
      grid: o.grid,
      blocks: ['forward', 'left', 'right'],
      maxBody: o.maxBody,
      maxRepeat: 9,
      hint: o.hint,
      explain: '버그를 고쳤더니 로봇이 깃발에 도착했어요! 찾고 → 고치고 → 다시 실행해 확인하는 것이 디버깅이에요.',
    },
  ];
}

const ORDER_EXPLAIN = '좋아요! 로봇은 순서가 하나만 바뀌어도 엉뚱하게 움직여요. 그래서 알고리즘은 순서가 아주 중요해요.';

/* ── 조건문 미로 ─────────────────────────────────────── */

/**
 * 글자 그림으로 미로 만들기: '#' 바위, '.' 길, 'S' 출발, 'G' 깃발.
 * 길 밖(바위)이 많으므로 직접 좌표를 쓰는 것보다 읽기 쉽다.
 */
function maze(rows: string[], dir: RobotDir): RobotGrid {
  const walls: { x: number; y: number }[] = [];
  let start = { x: 0, y: 0 };
  let goal = { x: 0, y: 0 };
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c === '#') walls.push({ x, y });
      if (c === 'S') start = { x, y };
      if (c === 'G') goal = { x, y };
    }),
  );
  return { cols: rows[0].length, rows: rows.length, start: { ...start, dir }, goal, walls };
}

/** 오른쪽으로만 꺾이는 소용돌이 */
const SPIRAL_R = maze(['S....', '####.', '..G#.', '.###.', '.....'], 'right');
/** 왼쪽으로만 꺾이는 소용돌이 */
const SPIRAL_L = maze(['....S', '.####', '.#G..', '.###.', '.....'], 'left');
/** 위로 출발, 오른쪽으로 꺾이는 길 */
const HOOK_R = maze(['......', '.####.', '.#G...', 'S#####'], 'up');
/** 위로 출발, 왼쪽으로 꺾이는 길 */
const HOOK_L = maze(['......', '.####.', '...G#.', '#####S'], 'up');

/** 조건문 로봇 문제 */
function ifMaze(grid: RobotGrid, turnWord: '오른쪽' | '왼쪽'): MissionStep {
  return {
    kind: 'robot-if',
    title: '직접 해 봐요: 조건문 로봇',
    question: '로봇은 깃발에 닿을 때까지 같은 판단을 되풀이해요. 앞이 막혔을 때와 막히지 않았을 때 할 일을 하나씩 골라 실행해요.',
    grid,
    blocks: ['forward', 'left', 'right'],
    hint: `앞이 뚫려 있으면 그냥 가면 돼요. 막혔을 때는 길이 꺾이는 쪽(이 미로는 ${turnWord})으로 돌아요.`,
    explain: `‘만약 앞이 막혔다면 ${turnWord}으로 돌기, 아니면 앞으로’ — 판단 하나로 꺾인 길을 모두 지나갔어요. 길이 길어져도 프로그램은 그대로예요!`,
  };
}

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
  {
    id: 'coding-lab.algorithm',
    buildingId: 'coding-lab',
    grades: [4, 5, 6],
    title: '알고리즘: 로봇 요리사에게 명령하기',
    summary: '로봇은 말한 그대로만 해요. 정확한 순서로, 잘게 나눈 명령을 만들어 로봇 요리사를 움직여요.',
    aiKind: 'rule-sim',
    minutes: 8,
    goals: [
      '알고리즘이 ‘일을 해결하는 순서’라는 것을 알아요.',
      '로봇이 따라 할 수 있게 명령을 정확하고 잘게 나눠요.',
      '순서가 틀린 곳을 찾아 고쳐요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '로봇 요리사 ‘쿡봇’',
        body: [
          '쿡봇은 아주 성실하지만, 들은 말을 글자 그대로만 따라 해요. 눈치껏 알아서 하는 일은 없어요.',
          '그래서 “샌드위치 만들어”라고만 하면 아무것도 못 해요. 무엇을, 어떤 차례로 할지 하나하나 알려 줘야 해요.',
          '이렇게 어떤 일을 해결하는 순서를 정확하게 적은 것을 ‘알고리즘’이라고 해요. 컴퓨터 프로그램도 알고리즘을 컴퓨터 말로 적은 거예요.',
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '너무 큰 명령 찾기',
              question: '쿡봇에게 준 샌드위치 명령이에요. 쿡봇이 그대로 따라 하기 가장 어려운 명령은 무엇일까요?',
              visual: { kind: 'card', title: '쿡봇에게 준 명령', lines: [{ text: '1. 식빵 두 장을 접시에 놓는다.' }, { text: '2. 잼을 바른다.' }, { text: '3. 식빵 두 장을 겹친다.' }] },
              options: [
                { text: '‘잼을 바른다’', correct: true },
                { text: '‘식빵 두 장을 접시에 놓는다’', feedback: '무엇을(식빵 두 장), 어디에(접시) 놓을지 분명해요.' },
                { text: '‘식빵 두 장을 겹친다’', feedback: '어떻게 할지 분명한 명령이에요. 다른 명령을 살펴봐요.' },
              ],
              explain: '맞아요! ‘잼을 바른다’ 안에는 잼 뚜껑 열기, 숟가락으로 뜨기, 빵에 펴 바르기처럼 여러 동작이 숨어 있어요. 로봇에게는 큰 일을 작은 동작으로 잘게 나눠 알려 줘야 해요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '너무 큰 명령 찾기',
              question: '쿡봇에게 준 컵라면 명령이에요. 쿡봇이 그대로 따라 하기 가장 어려운 명령은 무엇일까요?',
              visual: { kind: 'card', title: '쿡봇에게 준 명령', lines: [{ text: '1. 컵라면 뚜껑을 반쯤 연다.' }, { text: '2. 물을 붓는다.' }, { text: '3. 뚜껑을 닫고 3분 기다린다.' }] },
              options: [
                { text: '‘물을 붓는다’', correct: true },
                { text: '‘뚜껑을 반쯤 연다’', feedback: '얼마나 열지(반쯤)까지 알려 줬어요.' },
                { text: '‘뚜껑을 닫고 3분 기다린다’', feedback: '몇 분 기다릴지까지 분명해요.' },
              ],
              explain: '맞아요! 어떤 물을, 얼마나 부을지 빠졌어요. 찬물을 가득 부을 수도 있겠죠? 로봇에게는 ‘무엇을, 얼마나’까지 정확하게 알려 줘야 해요. (뜨거운 물은 꼭 어른과 함께 다뤄요.)',
            },
          ],
          [
            {
              kind: 'choice',
              title: '너무 큰 명령 찾기',
              question: '쿡봇에게 준 손 씻기 명령이에요. 쿡봇이 그대로 따라 하기 가장 어려운 명령은 무엇일까요?',
              visual: { kind: 'card', title: '쿡봇에게 준 명령', lines: [{ text: '1. 수도꼭지를 틀어 손을 적신다.' }, { text: '2. 깨끗하게 씻는다.' }, { text: '3. 수건으로 물기를 닦는다.' }] },
              options: [
                { text: '‘깨끗하게 씻는다’', correct: true },
                { text: '‘수도꼭지를 틀어 손을 적신다’', feedback: '무엇을 할지 분명한 명령이에요.' },
                { text: '‘수건으로 물기를 닦는다’', feedback: '무엇으로 무엇을 할지 분명해요.' },
              ],
              explain: '맞아요! ‘깨끗하게’는 사람마다 생각이 달라요. 로봇에게는 ‘비누를 묻혀 30초 동안 문지르고 물로 헹군다’처럼 정확하게 알려 줘야 해요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'order',
              title: '샌드위치 알고리즘',
              question: '쿡봇이 딸기잼 샌드위치를 만들 수 있게 명령을 차례대로 놓아요.',
              items: ['식빵 두 장을 접시에 나란히 놓는다.', '잼 병 뚜껑을 연다.', '숟가락으로 잼을 떠서 한 장 위에 펴 바른다.', '다른 한 장을 잼 바른 빵 위에 덮는다.'],
              hint: '빵이 있어야 잼을 바를 수 있고, 잼을 바른 뒤에 덮어요.',
              explain: ORDER_EXPLAIN,
            },
          ],
          [
            {
              kind: 'order',
              title: '양치 알고리즘',
              question: '쿡봇이 양치를 할 수 있게 명령을 차례대로 놓아요.',
              items: ['칫솔에 치약을 짠다.', '이를 위아래로 3분 동안 닦는다.', '물로 입을 헹군다.', '칫솔을 씻어 컵에 꽂는다.'],
              hint: '치약이 먼저, 칫솔 정리는 맨 마지막이에요.',
              explain: ORDER_EXPLAIN,
            },
          ],
          [
            {
              kind: 'order',
              title: '화분 물 주기 알고리즘',
              question: '쿡봇이 교실 화분에 물을 줄 수 있게 명령을 차례대로 놓아요.',
              items: ['손가락으로 흙을 만져 말랐는지 확인한다.', '물뿌리개에 물을 반쯤 담는다.', '흙 위에 물을 천천히 붓는다.', '화분 받침에 고인 물을 버린다.'],
              hint: '물을 줘야 하는지 먼저 확인해요. 고인 물은 물을 준 뒤에 버려요.',
              explain: ORDER_EXPLAIN,
            },
          ],
          [
            {
              kind: 'order',
              title: '라면 끓이기 알고리즘',
              question: '쿡봇이 라면을 끓일 수 있게 명령을 차례대로 놓아요. (불은 꼭 어른과 함께 써요.)',
              items: ['냄비에 물 550mL를 붓는다.', '불을 켜고 물이 끓을 때까지 기다린다.', '면과 수프를 넣는다.', '4분 30초 동안 끓인 뒤 불을 끈다.'],
              hint: '물이 먼저 끓어야 면을 넣어요. 불 끄기는 마지막이에요.',
              explain: ORDER_EXPLAIN,
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '순서 버그 고치기',
              question: '쿡봇이 만든 샌드위치에 잼이 하나도 없어요! 어떤 순서를 바꿔야 할까요?',
              visual: { kind: 'card', title: '쿡봇이 실행한 명령', lines: [{ text: '1. 식빵 두 장을 접시에 놓는다.' }, { text: '2. 식빵 두 장을 겹친다.' }, { text: '3. 잼을 떠서 빵 위에 바른다.' }] },
              options: [
                { text: '2번과 3번의 순서를 바꿔요.', correct: true },
                { text: '1번을 맨 뒤로 옮겨요.', feedback: '빵이 없으면 잼을 바를 곳이 없어요.' },
                { text: '순서는 상관없어요. 쿡봇이 고장 났어요.', feedback: '쿡봇은 명령을 그대로 따랐을 뿐이에요. 명령 순서를 살펴봐요.' },
              ],
              explain: '맞아요! 쿡봇은 고장 나지 않았어요. 명령 순서가 틀렸던 거예요. 이렇게 틀린 곳(버그)을 찾아 고치는 것을 ‘디버깅’이라고 해요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '순서 버그 고치기',
              question: '쿡봇이 양말과 신발을 신었는데 양말이 신발 위에 있어요! 어떤 순서를 바꿔야 할까요?',
              visual: { kind: 'card', title: '쿡봇이 실행한 명령', lines: [{ text: '1. 의자에 앉는다.' }, { text: '2. 신발을 신는다.' }, { text: '3. 양말을 신는다.' }, { text: '4. 일어선다.' }] },
              options: [
                { text: '2번과 3번의 순서를 바꿔요.', correct: true },
                { text: '1번과 4번의 순서를 바꿔요.', feedback: '그러면 일어선 채로 신발을 신게 돼요. 양말과 신발 순서를 살펴봐요.' },
                { text: '4번을 지워요.', feedback: '일어서기는 문제가 아니에요. 양말이 왜 바깥에 있을지 생각해 봐요.' },
              ],
              explain: '맞아요! 양말을 먼저, 신발을 나중에 신어야 해요. 명령은 맞아도 순서가 틀리면 결과가 엉뚱해져요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '순서 버그 고치기',
              question: '쿡봇이 컵라면을 만들었는데 면이 딱딱해요! 어떤 순서를 바꿔야 할까요?',
              visual: { kind: 'card', title: '쿡봇이 실행한 명령', lines: [{ text: '1. 뚜껑을 반쯤 연다.' }, { text: '2. 3분 기다린다.' }, { text: '3. 뜨거운 물을 안쪽 선까지 붓는다.' }, { text: '4. 젓가락으로 먹는다.' }] },
              options: [
                { text: '2번과 3번의 순서를 바꿔요.', correct: true },
                { text: '1번과 4번의 순서를 바꿔요.', feedback: '뚜껑을 열지 않으면 먹을 수 없어요. 기다리는 때를 살펴봐요.' },
                { text: '4번을 맨 앞으로 옮겨요.', feedback: '물을 붓기 전에 먹을 수는 없어요.' },
              ],
              explain: '맞아요! 물을 부은 뒤에 기다려야 면이 익어요. 순서 하나가 결과를 바꿔요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '조건이 필요해요',
              question: '쿡봇이 아침마다 학교 갈 준비를 해요. 비 오는 날에만 우산을 챙기게 하려면 어떤 명령이 필요할까요?',
              options: [
                { text: '“만약 비가 오면, 우산을 챙긴다.”', correct: true },
                { text: '“우산을 챙긴다.”', feedback: '그러면 맑은 날에도 늘 우산을 챙겨요.' },
                { text: '“우산을 챙기지 않는다.”', feedback: '그러면 비 오는 날에 젖어요.' },
              ],
              explain: '맞아요! ‘만약 ~라면’처럼 상황에 따라 다르게 움직이게 하는 명령을 ‘조건문’이라고 해요. 엔트리·스크래치에도 ‘만약 ~라면’ 블록이 있어요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '조건이 필요해요',
              question: '쿡봇이 물을 끓여요. 물이 끓으면 불을 끄게 하려면 어떤 명령이 알맞을까요?',
              options: [
                { text: '“물이 끓을 때까지 기다리다가, 끓으면 불을 끈다.”', correct: true },
                { text: '“불을 끈다.”', feedback: '그러면 물이 끓기도 전에 불을 꺼 버려요.' },
                { text: '“계속 기다린다.”', feedback: '언제 멈출지 정하지 않으면 영원히 기다려요.' },
              ],
              explain: '맞아요! 상황(물이 끓었는지)을 확인하고 그에 따라 행동하는 것이 조건이에요. 알고리즘에는 순서뿐 아니라 이런 판단도 들어가요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '같은 일, 다른 알고리즘',
              question: '집에서 학교까지 가는 알고리즘을 친구마다 다르게 만들었어요. 바른 생각은 무엇일까요?',
              options: [
                { text: '목적지에 잘 도착한다면 알고리즘은 여러 개일 수 있어요. 더 빠르거나 안전한 것을 고를 수 있어요.', correct: true },
                { text: '정답 알고리즘은 딱 하나뿐이에요.', feedback: '같은 문제도 여러 방법으로 풀 수 있어요.' },
                { text: '명령이 많을수록 좋은 알고리즘이에요.', feedback: '같은 일을 한다면 오히려 짧고 분명한 쪽이 더 좋아요.' },
              ],
              explain: '맞아요! 하나의 문제에도 여러 알고리즘이 있어요. 프로그래머는 그중 더 빠르고, 정확하고, 안전한 방법을 골라요.',
            },
          ],
        ],
      },
    ],
    outro: '정확한 순서, 잘게 나눈 명령, 상황에 따른 판단 — 이제 여러분은 알고리즘을 설계할 줄 알아요!',
    reward: { xp: 40, coins: 12 },
    runner: { type: 'steps' },
  },
  {
    id: 'coding-lab.debugging',
    buildingId: 'coding-lab',
    grades: [4, 5, 6],
    title: '디버깅: 고장 난 로봇 코드 고치기',
    summary: '로봇이 엉뚱하게 움직여요. 프로그램에서 버그를 찾아 고치고, 다시 실행해 확인해요.',
    aiKind: 'rule-sim',
    minutes: 10,
    goals: [
      '버그와 디버깅이 무엇인지 알아요.',
      '프로그램을 한 줄씩 따라가며 틀린 곳을 찾아요.',
      '고친 뒤에는 꼭 다시 실행해서 확인해요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '버그와 디버깅',
        body: [
          '프로그램 속의 실수를 ‘버그(벌레)’라고 해요. 옛날 컴퓨터 속에 진짜 나방이 들어가 고장을 일으킨 일이 있어서 붙은 이름이라고 해요.',
          '버그를 찾아 고치는 일을 ‘디버깅’이라고 해요. 프로그래머는 코드를 쓰는 시간만큼 디버깅에도 시간을 써요. 틀리는 건 부끄러운 일이 아니에요!',
          '디버깅 비법: 로봇이 된 것처럼 프로그램을 한 줄씩 따라가 보세요. 내가 예상한 움직임과 달라지는 곳이 바로 버그가 있는 곳이에요.',
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            findBug(
              BUG_TURN,
              ['forward', 'forward', 'right', 'forward', 'forward'],
              '로봇이 아래쪽 바닥 밖으로 나가려다 멈췄어요.',
              '3번째 줄 ‘↱ 오른쪽으로 돌기’를 ‘↰ 왼쪽으로 돌기’로 바꿔요.',
              [
                ['1번째 줄 ‘▶ 앞으로’를 지워요.', '처음 두 칸은 잘 갔어요. 로봇이 방향을 바꾸는 곳을 살펴봐요.'],
                ['마지막에 ‘▶ 앞으로’를 하나 더 넣어요.', '로봇은 이미 엉뚱한 방향을 보고 있어요. 더 가면 더 멀어져요.'],
              ],
              '맞아요! 깃발은 위쪽에 있는데 로봇이 오른쪽으로 돌아 아래를 보게 됐어요. 돌기 방향 하나가 버그였어요.',
            ),
          ],
          [
            findBug(
              BUG_EARLY,
              ['forward', 'forward', 'right', 'forward', 'forward', 'forward'],
              '로봇이 아래로 내려가다 바닥 끝에 부딪혔어요.',
              '‘↱ 오른쪽으로 돌기’ 전에 ‘▶ 앞으로’가 3번 있어야 해요. 돌기가 너무 일찍 나왔어요.',
              [
                ['‘↱ 오른쪽으로 돌기’를 ‘↰ 왼쪽으로 돌기’로 바꿔요.', '왼쪽으로 돌면 위를 보게 돼요. 깃발은 아래쪽에 있어요.'],
                ['마지막 ‘▶ 앞으로’를 하나 더 넣어요.', '이미 부딪혔어요. 더 넣어도 해결되지 않아요. 돌기 전에 몇 칸 갔는지 세어 봐요.'],
              ],
              '맞아요! 깃발까지 가려면 오른쪽으로 3칸 간 뒤에 돌아야 해요. 명령은 맞는데 놓인 자리가 틀린 버그였어요.',
            ),
          ],
          [
            findBug(
              BUG_MISSING,
              ['forward', 'forward', 'right', 'forward', 'forward'],
              '로봇이 깃발 바로 아래 칸에서 멈췄어요.',
              '처음에 ‘▶ 앞으로’가 하나 빠졌어요. 위로 3칸 가야 해요.',
              [
                ['‘↱ 오른쪽으로 돌기’를 지워요.', '돌지 않으면 계속 위로만 가요. 깃발은 오른쪽에도 있어요.'],
                ['마지막에 ‘↰ 왼쪽으로 돌기’를 넣어요.', '방향만 바뀌고 자리는 그대로예요.'],
              ],
              '맞아요! 위로 2칸만 가서 한 줄이 모자랐어요. 빠진 명령도 흔한 버그예요.',
            ),
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          fixLoop({
            grid: STRAIGHT_6,
            body: ['forward'],
            repeat: 5,
            happens: '로봇이 깃발 한 칸 앞에서 멈췄어요.',
            right: '반복 횟수가 모자라요. 5번이 아니라 6번 반복해야 해요.',
            wrong: [
              ['반복 상자에 ‘↱ 오른쪽으로 돌기’를 넣어야 해요.', '길은 곧게 뻗어 있어요. 돌 필요가 없어요.'],
              ['반복을 쓰면 안 돼요.', '반복은 잘 쓰였어요. 횟수를 세어 봐요.'],
            ],
            why: '맞아요! 깃발까지 6칸인데 5번만 반복했어요. 반복 횟수 버그는 아주 자주 나와요.',
            maxBody: 2,
            hint: '깃발까지 몇 칸인지 다시 세어 보고, 그 수만큼 반복해요.',
          }),
          fixLoop({
            grid: STAIRS_UP,
            body: ['forward', 'right', 'forward', 'left'],
            repeat: 3,
            happens: '로봇이 아래쪽 바닥 밖으로 나가려다 멈췄어요.',
            right: '돌기 방향이 반대예요. ‘↰ 왼쪽’ 먼저, ‘↱ 오른쪽’ 나중이에요.',
            wrong: [
              ['반복 횟수를 4번으로 늘려야 해요.', '첫 번째 계단에서 이미 멈췄어요. 횟수 문제가 아니에요.'],
              ['‘▶ 앞으로’를 하나 빼야 해요.', '한 계단에는 앞으로 2번이 필요해요. 돌기 방향을 살펴봐요.'],
            ],
            why: '맞아요! 오른쪽으로 먼저 돌아서 계단을 내려가려 했어요. 왼쪽으로 돌아야 위로 올라가요.',
            maxBody: 4,
            hint: '한 계단 = ‘▶ 앞으로 → ↰ 왼쪽으로 돌기 → ▶ 앞으로 → ↱ 오른쪽으로 돌기’ 예요.',
          }),
          fixLoop({
            grid: STAIRS_WIDE,
            body: ['forward', 'left', 'forward', 'right'],
            repeat: 3,
            happens: '로봇이 깃발에 닿지 못하고 중간에서 멈췄어요.',
            right: '이 계단은 두 칸씩 넓어요. ‘▶ 앞으로’가 하나 더 있어야 해요.',
            wrong: [
              ['반복 횟수를 6번으로 늘려야 해요.', '횟수를 늘리면 계단 모양과 다르게 올라가다 부딪혀요. 한 계단에 몇 칸 가는지 세어 봐요.'],
              ['돌기 방향이 반대예요.', '왼쪽으로 돌아 위로 올라가는 건 맞아요. 앞으로 가는 칸 수를 살펴봐요.'],
            ],
            why: '맞아요! 넓은 계단은 두 칸 가고 한 칸 올라가요. 반복 상자 안의 묶음이 실제 길의 규칙과 같아야 해요.',
            maxBody: 5,
            hint: '한 계단 = ‘▶ 앞으로 → ▶ 앞으로 → ↰ 왼쪽으로 돌기 → ▶ 앞으로 → ↱ 오른쪽으로 돌기’ 예요.',
          }),
          fixLoop({
            grid: BUG_PASS,
            body: ['forward', 'forward'],
            repeat: 4,
            happens: '로봇이 깃발을 지나 바닥 끝에 부딪혔어요.',
            right: '반복 상자 안에 ‘▶ 앞으로’가 2개라 8칸을 가요. 4칸만 가게 고쳐야 해요.',
            wrong: [
              ['반복 횟수를 5번으로 늘려야 해요.', '이미 너무 멀리 갔어요. 늘리면 더 멀리 가요.'],
              ['‘↰ 왼쪽으로 돌기’를 넣어야 해요.', '길은 곧아요. 몇 칸을 가는지 계산해 봐요: 2개 × 4번.'],
            ],
            why: '맞아요! 반복 상자 안 명령 수 × 반복 횟수 = 움직이는 수예요. 2 × 4 = 8칸이라 지나쳤어요. ‘앞으로 1개 × 4번’ 또는 ‘앞으로 2개 × 2번’으로 고쳐요.',
            maxBody: 2,
            hint: '깃발까지 4칸이에요. 반복 상자 안 명령 수 × 반복 횟수가 4가 되게 해요.',
          }),
        ],
      },
      {
        kind: 'order',
        title: '디버깅 순서',
        question: '프로그램이 생각대로 움직이지 않을 때 하는 디버깅 순서를 맞춰 봐요.',
        items: [
          '실행해서 무엇이 잘못되는지 살펴봐요.',
          '한 줄씩 따라가며 예상과 달라지는 곳을 찾아요.',
          '찾은 곳을 한 군데 고쳐요.',
          '다시 실행해서 제대로 되는지 확인해요.',
        ],
        hint: '먼저 문제를 보고 → 찾고 → 고치고 → 마지막에 다시 확인해요.',
        explain: '좋아요! 한 번에 여러 곳을 고치면 무엇 때문에 나아졌는지 알기 어려워요. 한 군데씩 고치고 확인하는 게 비법이에요.',
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '디버깅하는 마음',
              question: '친구가 만든 게임에서 버그를 발견했어요. 가장 좋은 행동은 무엇일까요?',
              options: [
                { text: '“이 부분에서 캐릭터가 멈춰. 같이 찾아볼까?” 하고 어디서 생기는지 알려 줘요.', correct: true },
                { text: '“네 게임 엉망이야!”라고 말해요.', feedback: '버그는 누구에게나 생겨요. 어디서 생기는지 알려 주는 것이 도움이 돼요.' },
                { text: '말하지 않고 모른 척해요.', feedback: '알려 주면 친구가 더 좋은 게임을 만들 수 있어요.' },
              ],
              explain: '맞아요! 실제 프로그래머들도 서로의 코드를 보며 버그를 찾아 줘요. 어디서, 어떻게 생기는지 구체적으로 말해 주면 큰 도움이 돼요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '디버깅하는 마음',
              question: '내 프로그램이 세 번이나 실패했어요. 가장 좋은 생각은 무엇일까요?',
              options: [
                { text: '실패할 때마다 어디서 달라졌는지 보면 버그에 가까워지고 있어요.', correct: true },
                { text: '나는 코딩을 못하나 봐요. 그만할래요.', feedback: '실패는 버그를 찾는 단서예요. 프로그래머들도 매일 실패하고 고쳐요.' },
                { text: '아무 블록이나 바꿔 보다 보면 언젠가 되겠죠.', feedback: '아무거나 바꾸면 새 버그가 생길 수 있어요. 한 줄씩 따라가 보며 찾아요.' },
              ],
              explain: '맞아요! 실패한 결과는 ‘여기가 이상해요’라고 알려 주는 힌트예요. 끈기 있게 한 곳씩 고쳐 나가요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '디버깅하는 마음',
              question: '버그를 고쳤어요! 그다음에 꼭 해야 할 일은 무엇일까요?',
              options: [
                { text: '다시 실행해서 정말 고쳐졌는지, 다른 곳이 망가지지 않았는지 확인해요.', correct: true },
                { text: '고쳤으니 바로 친구에게 보내요.', feedback: '고친 줄 알았는데 아닐 수도 있어요. 먼저 확인해요.' },
                { text: '다른 곳도 미리 다 바꿔 놓아요.', feedback: '잘 되는 곳까지 바꾸면 새 버그가 생길 수 있어요.' },
              ],
              explain: '맞아요! 고친 뒤에는 꼭 다시 실행해 확인해요. 이것을 ‘테스트’라고 해요.',
            },
          ],
        ],
      },
    ],
    outro: '버그 사냥 성공! 틀린 곳을 찾고, 고치고, 다시 확인하는 디버깅 탐정이 되었어요.',
    reward: { xp: 50, coins: 15 },
    runner: { type: 'steps' },
  },
  {
    id: 'coding-lab.condition-robot',
    buildingId: 'coding-lab',
    grades: [5, 6],
    title: '조건문 로봇: 만약 ~라면',
    summary: '‘만약 앞이 막혔다면’처럼 상황을 보고 스스로 판단하는 로봇을 만들어 미로를 빠져나가요.',
    aiKind: 'rule-sim',
    minutes: 10,
    goals: [
      '조건문(만약 ~라면, 아니면)이 무엇인지 알아요.',
      '상황에 따라 다르게 움직이는 프로그램을 만들어요.',
      '반복과 조건을 함께 써서 긴 미로도 짧은 코드로 해결해요.',
    ],
    steps: [
      {
        kind: 'explain',
        title: '판단하는 로봇',
        body: [
          '지금까지 로봇은 정해 준 명령을 순서대로만 했어요. 그래서 길이 바뀌면 프로그램을 처음부터 다시 써야 했어요.',
          '‘만약 ~라면 ~하고, 아니면 ~한다’처럼 상황을 보고 할 일을 고르게 하는 명령을 ‘조건문’이라고 해요. 엔트리·스크래치의 ‘만약 ~라면’ 블록이 바로 조건문이에요.',
          '이번 로봇은 한 칸 움직일 때마다 앞을 살펴요. ‘앞이 막혔나요?’라는 질문의 답(예/아니오)에 따라 할 일을 골라요.',
        ],
        visual: {
          kind: 'card',
          title: '조건문 모양',
          lines: [
            { text: '🔁 깃발에 닿을 때까지 반복하기' },
            { text: '◇ 만약 앞이 막혔다면', indent: 1 },
            { text: '→ (막혔을 때 할 일)', indent: 2 },
            { text: '◇ 아니면', indent: 1 },
            { text: '→ (막히지 않았을 때 할 일)', indent: 2 },
          ],
        },
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '생활 속 조건문',
              question: '다음 중 조건문으로 표현하기 가장 알맞은 것은 무엇일까요?',
              options: [
                { text: '만약 신호등이 초록불이라면 건너고, 아니면 기다린다.', correct: true },
                { text: '아침 8시에 학교에 간다.', feedback: '상황을 보고 고르는 부분이 없어요. 늘 똑같이 하는 순서예요.' },
                { text: '줄넘기를 10번 한다.', feedback: '같은 일을 되풀이하는 반복이에요.' },
              ],
              explain: '맞아요! 신호등 색(상황)에 따라 할 일이 달라져요. 이것이 조건문이에요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '생활 속 조건문',
              question: '자동문은 어떤 조건문으로 움직일까요?',
              options: [
                { text: '만약 앞에 사람이 있다면 문을 열고, 아니면 문을 닫는다.', correct: true },
                { text: '문을 10번 열고 닫는다.', feedback: '그러면 사람이 없어도 열리고 닫혀요. 상황을 살피지 않아요.' },
                { text: '하루 종일 문을 연다.', feedback: '그러면 겨울에 너무 추워요. 사람이 있을 때만 열어야 해요.' },
              ],
              explain: '맞아요! 자동문은 센서로 사람을 살피고, 그 결과에 따라 열거나 닫아요. 우리 주변 기계에는 조건문이 아주 많아요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '생활 속 조건문',
              question: '게임에서 캐릭터가 동전에 닿으면 점수가 올라가요. 이것을 조건문으로 쓰면?',
              options: [
                { text: '만약 동전에 닿았다면 점수를 1 올린다.', correct: true },
                { text: '점수를 계속 1씩 올린다.', feedback: '그러면 동전을 먹지 않아도 점수가 올라가요.' },
                { text: '동전을 10개 만든다.', feedback: '동전을 만드는 것과 점수를 올리는 것은 다른 일이에요.' },
              ],
              explain: '맞아요! 게임은 ‘만약 ~에 닿았다면’ 같은 조건문으로 가득해요. 엔트리에서도 이 블록을 자주 써요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '로봇의 다음 행동',
              question: '로봇 앞에 바위가 있어요. 이 프로그램이라면 로봇은 다음에 무엇을 할까요?',
              visual: {
                kind: 'card',
                title: '로봇의 프로그램',
                lines: [
                  { text: '◇ 만약 앞이 막혔다면' },
                  { text: '→ ↱ 오른쪽으로 돌기', indent: 1 },
                  { text: '◇ 아니면' },
                  { text: '→ ▶ 앞으로', indent: 1 },
                ],
              },
              options: [
                { text: '오른쪽으로 돌아요.', correct: true },
                { text: '앞으로 가요.', feedback: '앞이 막혔으니 ‘만약’ 쪽 명령을 해요.' },
                { text: '아무것도 안 해요.', feedback: '조건문은 예일 때도, 아니오일 때도 할 일이 정해져 있어요.' },
              ],
              explain: '맞아요! ‘앞이 막혔나요?’의 답이 ‘예’라서 ‘만약’ 쪽 명령(오른쪽으로 돌기)을 해요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '로봇의 다음 행동',
              question: '로봇 앞이 뻥 뚫려 있어요. 이 프로그램이라면 로봇은 다음에 무엇을 할까요?',
              visual: {
                kind: 'card',
                title: '로봇의 프로그램',
                lines: [
                  { text: '◇ 만약 앞이 막혔다면' },
                  { text: '→ ↰ 왼쪽으로 돌기', indent: 1 },
                  { text: '◇ 아니면' },
                  { text: '→ ▶ 앞으로', indent: 1 },
                ],
              },
              options: [
                { text: '앞으로 가요.', correct: true },
                { text: '왼쪽으로 돌아요.', feedback: '앞이 막히지 않았으니 ‘아니면’ 쪽 명령을 해요.' },
                { text: '오른쪽으로 돌아요.', feedback: '이 프로그램에는 오른쪽으로 도는 명령이 없어요.' },
              ],
              explain: '맞아요! 답이 ‘아니오’라서 ‘아니면’ 쪽 명령(앞으로)을 해요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '로봇의 다음 행동',
              question: '이 프로그램으로 움직이는 로봇이 벽 앞에 섰어요. 왜 계속 제자리에서 빙글빙글 돌까요?',
              visual: {
                kind: 'card',
                title: '로봇의 프로그램',
                lines: [
                  { text: '◇ 만약 앞이 막혔다면' },
                  { text: '→ ▶ 앞으로', indent: 1 },
                  { text: '◇ 아니면' },
                  { text: '→ ↱ 오른쪽으로 돌기', indent: 1 },
                ],
              },
              options: [
                { text: '‘만약’과 ‘아니면’의 명령이 서로 바뀌었어요.', correct: true },
                { text: '반복을 너무 많이 해서요.', feedback: '반복은 문제가 아니에요. 막혔을 때 무엇을 하는지 보세요.' },
                { text: '로봇이 고장 났어요.', feedback: '로봇은 프로그램대로 움직였어요. 조건마다 고른 명령을 살펴봐요.' },
              ],
              explain: '맞아요! 앞이 뚫려 있을 때 돌고, 막혔을 때 앞으로 가려 하니 엉뚱해요. 조건과 명령의 짝이 맞아야 해요.',
            },
          ],
        ],
      },
      {
        kind: 'random',
        variants: [[ifMaze(SPIRAL_R, '오른쪽')], [ifMaze(SPIRAL_L, '왼쪽')], [ifMaze(HOOK_R, '오른쪽')], [ifMaze(HOOK_L, '왼쪽')]],
      },
      {
        kind: 'random',
        variants: [
          [
            {
              kind: 'choice',
              title: '조건문의 힘',
              question: '미로 길이가 두 배로 길어졌어요. 조건문 프로그램은 어떻게 바꿔야 할까요?',
              options: [
                { text: '꺾이는 방향이 같다면 그대로 써도 돼요.', correct: true },
                { text: '명령 블록을 두 배로 늘려야 해요.', feedback: '로봇이 매번 앞을 살피고 판단하니까 길이가 달라져도 괜찮아요.' },
                { text: '처음부터 완전히 다시 써야 해요.', feedback: '순서만 적은 프로그램이라면 그렇지만, 조건문 프로그램은 상황을 보고 판단해요.' },
              ],
              explain: '맞아요! 조건문은 정해진 길이 아니라 ‘상황에 따른 규칙’을 적기 때문에 다른 길에서도 쓸 수 있어요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '조건문의 힘',
              question: '로봇 청소기가 벽에 부딪히지 않고 방을 돌아다녀요. 어떤 프로그램이 들어 있을까요?',
              options: [
                { text: '만약 앞에 장애물이 있다면 방향을 바꾸고, 아니면 앞으로 간다.', correct: true },
                { text: '앞으로 100칸 간다.', feedback: '그러면 벽에 쿵 부딪혀요.' },
                { text: '오른쪽으로만 계속 돈다.', feedback: '그러면 제자리에서 맴돌아요.' },
              ],
              explain: '맞아요! 로봇 청소기는 센서로 앞을 살피고 조건문으로 판단해요. 오늘 만든 로봇과 같은 원리예요.',
            },
          ],
          [
            {
              kind: 'choice',
              title: '조건문의 힘',
              question: '반복과 조건문을 함께 쓰면 좋은 점은 무엇일까요?',
              options: [
                { text: '매번 상황을 살피며 되풀이하니까, 처음 보는 길도 해결할 수 있어요.', correct: true },
                { text: '로봇이 더 빨리 달려요.', feedback: '빠르기는 그대로예요. 달라지는 것은 판단하는 힘이에요.' },
                { text: '블록을 하나도 안 써도 돼요.', feedback: '블록은 필요해요. 대신 적은 블록으로 많은 일을 해요.' },
              ],
              explain: '맞아요! 반복은 ‘되풀이’, 조건문은 ‘판단’이에요. 둘을 함께 쓰면 똑똑한 프로그램이 돼요.',
            },
          ],
        ],
      },
    ],
    outro: '판단하는 로봇 완성! 이제 ‘만약 ~라면’으로 상황에 맞게 움직이는 프로그램을 만들 수 있어요.',
    reward: { xp: 60, coins: 20 },
    runner: { type: 'steps' },
  },
];
