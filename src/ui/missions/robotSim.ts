import type { RobotCommand, RobotDir, RobotGrid } from '../../core/types';

/** 로봇 길 찾기 규칙 (규칙 기반 시뮬레이션 — 실제 AI 아님). 화면과 분리된 순수 계산. */

export interface RobotState {
  x: number;
  y: number;
  dir: RobotDir;
}

export type RunEnd = 'goal' | 'bump' | 'passed-goal' | 'short' | 'stuck';

export interface RunResult {
  /** 처음 상태 포함, 명령 하나마다 한 칸 */
  frames: RobotState[];
  end: RunEnd;
}

const ORDER: RobotDir[] = ['up', 'right', 'down', 'left'];
const DELTA: Record<RobotDir, [number, number]> = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };

export function turn(dir: RobotDir, cmd: 'left' | 'right'): RobotDir {
  const i = ORDER.indexOf(dir);
  return ORDER[(i + (cmd === 'right' ? 1 : 3)) % 4];
}

export function isBlocked(grid: RobotGrid, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= grid.cols || y >= grid.rows) return true;
  return grid.walls.some((w) => w.x === x && w.y === y);
}

/** 로봇 앞 칸이 막혔는지 (조건문 로봇의 조건) */
export function isBlockedAhead(grid: RobotGrid, s: RobotState): boolean {
  const [dx, dy] = DELTA[s.dir];
  return isBlocked(grid, s.x + dx, s.y + dy);
}

/** 반복 상자(body)를 repeat 번 실행. 막힌 칸으로 가려 하면 그 자리에서 멈춘다. */
export function runLoop(grid: RobotGrid, body: RobotCommand[], repeat: number): RunResult {
  let s: RobotState = { ...grid.start };
  const frames: RobotState[] = [s];
  let visitedGoal = false;
  for (let r = 0; r < repeat; r++) {
    for (const cmd of body) {
      if (cmd === 'forward') {
        const [dx, dy] = DELTA[s.dir];
        if (isBlocked(grid, s.x + dx, s.y + dy)) return { frames, end: 'bump' };
        s = { ...s, x: s.x + dx, y: s.y + dy };
      } else {
        s = { ...s, dir: turn(s.dir, cmd) };
      }
      frames.push(s);
      if (s.x === grid.goal.x && s.y === grid.goal.y) visitedGoal = true;
    }
  }
  const atGoal = s.x === grid.goal.x && s.y === grid.goal.y;
  return { frames, end: atGoal ? 'goal' : visitedGoal ? 'passed-goal' : 'short' };
}

/**
 * 조건문 로봇: 깃발에 닿을 때까지 반복 { 만약 앞이 막혔다면 thenCmd 아니면 elseCmd }.
 * 같은 자리·방향으로 다시 오면 '맴돌기(stuck)'로 멈춘다. maxSteps 를 넘기면 'short'.
 */
export function runIf(grid: RobotGrid, thenCmd: RobotCommand, elseCmd: RobotCommand, maxSteps = 60): RunResult {
  let s: RobotState = { ...grid.start };
  const frames: RobotState[] = [s];
  const seen = new Set<string>([`${s.x},${s.y},${s.dir}`]);
  for (let i = 0; i < maxSteps; i++) {
    if (s.x === grid.goal.x && s.y === grid.goal.y) return { frames, end: 'goal' };
    const [dx, dy] = DELTA[s.dir];
    const blocked = isBlocked(grid, s.x + dx, s.y + dy);
    const cmd = blocked ? thenCmd : elseCmd;
    if (cmd === 'forward') {
      if (blocked) return { frames, end: 'bump' };
      s = { ...s, x: s.x + dx, y: s.y + dy };
    } else {
      s = { ...s, dir: turn(s.dir, cmd) };
    }
    frames.push(s);
    const key = `${s.x},${s.y},${s.dir}`;
    if (seen.has(key) && !(s.x === grid.goal.x && s.y === grid.goal.y)) return { frames, end: 'stuck' };
    seen.add(key);
  }
  const atGoal = s.x === grid.goal.x && s.y === grid.goal.y;
  return { frames, end: atGoal ? 'goal' : 'short' };
}

export const COMMAND_LABEL: Record<RobotCommand, { icon: string; text: string }> = {
  forward: { icon: '▶', text: '앞으로' },
  left: { icon: '↰', text: '왼쪽으로 돌기' },
  right: { icon: '↱', text: '오른쪽으로 돌기' },
};

export const END_MESSAGE: Record<Exclude<RunEnd, 'goal'>, string> = {
  bump: '바위나 바닥 끝에 부딪혀 멈췄어요. 어디서 막혔는지 보고 고쳐 봐요.',
  'passed-goal': '깃발을 지나쳤어요. 반복 횟수를 줄여 봐요.',
  short: '아직 깃발에 닿지 못했어요. 반복 횟수나 명령을 바꿔 봐요.',
  stuck: '로봇이 같은 자리에서 빙글빙글 맴돌아요. 막혔을 때와 안 막혔을 때 할 일을 다시 골라 봐요.',
};
