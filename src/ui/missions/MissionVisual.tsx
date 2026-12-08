import type { MissionVisual as Visual, RobotGrid as Grid, RobotDir } from '../../core/types';

const DIR_ROT: Record<RobotDir, number> = { up: -90, right: 0, down: 90, left: 180 };

/** 로봇 격자. robot 을 주면 그 위치·방향에 그리고, trail 칸은 지나온 길로 칠한다. */
export function RobotGridView({
  grid,
  robot,
  trail = [],
  bumped = false,
}: {
  grid: Grid;
  robot?: { x: number; y: number; dir: RobotDir };
  trail?: { x: number; y: number }[];
  bumped?: boolean;
}) {
  const r = robot ?? grid.start;
  const cells = [];
  for (let y = 0; y < grid.rows; y++) {
    for (let x = 0; x < grid.cols; x++) {
      const wall = grid.walls.some((w) => w.x === x && w.y === y);
      const goal = grid.goal.x === x && grid.goal.y === y;
      const walked = trail.some((t) => t.x === x && t.y === y);
      cells.push(
        <div key={`${x}-${y}`} className={`rg-cell${wall ? ' is-wall' : ''}${walked ? ' is-walked' : ''}`}>
          {goal && <span className="rg-goal" aria-hidden="true">⚑</span>}
        </div>,
      );
    }
  }
  return (
    <div
      className="robot-grid"
      style={{ gridTemplateColumns: `repeat(${grid.cols}, 1fr)`, aspectRatio: `${grid.cols} / ${grid.rows}` }}
      role="img"
      aria-label={`로봇 길 그림: 가로 ${grid.cols}칸, 세로 ${grid.rows}칸. 로봇은 ${r.x + 1}번째 줄 ${r.y + 1}번째 칸, 깃발은 ${grid.goal.x + 1}번째 줄 ${grid.goal.y + 1}번째 칸에 있어요.`}
    >
      {cells}
      <div
        className={`rg-robot${bumped ? ' is-bumped' : ''}`}
        style={{ left: `${(r.x / grid.cols) * 100}%`, top: `${(r.y / grid.rows) * 100}%`, width: `${100 / grid.cols}%`, height: `${100 / grid.rows}%` }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 40 40" style={{ transform: `rotate(${DIR_ROT[r.dir]}deg)` }}>
          <rect x="7" y="9" width="24" height="22" rx="5" fill="#f4f6f7" stroke="#17324d" strokeWidth="2.5" />
          <circle cx="24" cy="16" r="3" fill="#1f9e8f" />
          <circle cx="24" cy="24" r="3" fill="#1f9e8f" />
          <path d="M31 14 L38 20 L31 26 Z" fill="#e2b33c" stroke="#17324d" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}

export default function MissionVisual({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'robot-grid':
      return <RobotGridView grid={visual.grid} />;
    case 'news':
      return (
        <article className="news-card" aria-label="살펴볼 글">
          <div className="news-meta">
            <span>
              <b>출처</b> {visual.source}
            </span>
            <span>
              <b>날짜</b> {visual.date}
            </span>
          </div>
          <h3 className="news-headline">{visual.headline}</h3>
          <p className="news-body">{visual.body}</p>
          {visual.note && <p className="news-note">{visual.note}</p>}
        </article>
      );
    case 'message':
      return (
        <div className="chat-card" aria-label="받은 메시지">
          <div className="chat-from">{visual.from}</div>
          <div className="chat-bubble">{visual.text}</div>
        </div>
      );
    case 'ai-chat':
      return (
        <div className="ai-chat" aria-label="AI 챗봇과 나눈 대화">
          <div className="ai-chat-row is-me">
            <span className="ai-chat-who">나</span>
            <div className="ai-chat-bubble">{visual.ask}</div>
          </div>
          <div className="ai-chat-row is-ai">
            <span className="ai-chat-who" aria-hidden="true">
              AI
            </span>
            <span className="sr-only">AI 챗봇의 답</span>
            <div className="ai-chat-bubble">{visual.answer}</div>
          </div>
          {visual.note && <p className="news-note">{visual.note}</p>}
        </div>
      );
  }
}
