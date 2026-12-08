import type { MissionVisual as Visual, RobotGrid as Grid, RobotDir } from '../../core/types';
import { COMMAND_LABEL } from './robotSim';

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
    case 'robot-code':
      return (
        <div className="robot-code">
          <RobotGridView grid={visual.grid} />
          <div className="code-listing" aria-label="로봇에게 준 프로그램">
            {visual.repeat ? <div className="code-loop-head">🔁 {visual.repeat}번 반복</div> : null}
            <ol className={visual.repeat ? 'in-loop' : ''}>
              {visual.program.map((c, i) => (
                <li key={i}>
                  <span aria-hidden="true">{COMMAND_LABEL[c].icon}</span> {COMMAND_LABEL[c].text}
                </li>
              ))}
            </ol>
          </div>
        </div>
      );
    case 'bit-cards': {
      const n = visual.bits.length;
      return (
        <div className="bit-cards" role="img" aria-label={`점 카드 ${n}장: ${visual.bits.map((b, i) => `${2 ** (n - 1 - i)}점 카드 ${b ? '앞면' : '뒷면'}`).join(', ')}`}>
          {visual.bits.map((b, i) => {
            const dots = 2 ** (n - 1 - i);
            return (
              <div key={i} className={`bit-card${b ? ' is-up' : ' is-down'}`}>
                <div className="bit-dots" aria-hidden="true">
                  {b ? Array.from({ length: dots }, (_, k) => <i key={k} />) : null}
                </div>
                <b className="bit-num">{b ? dots : '뒷면'}</b>
                <span className="bit-digit">{b}</span>
              </div>
            );
          })}
        </div>
      );
    }
    case 'pixels': {
      const showImage = visual.showImage !== false;
      const cols = visual.rows[0]?.length ?? 0;
      return (
        <div className="pixel-wrap">
          {showImage && (
            <div className="pixel-grid" role="img" aria-label="0과 1로 칠한 픽셀 그림" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {visual.rows.flatMap((r, y) => [...r].map((c, x) => <i key={`${x}-${y}`} className={c === '1' ? 'on' : ''} />))}
            </div>
          )}
          {visual.showCode && (
            <ol className="pixel-code" aria-label="한 줄씩 적은 숫자">
              {visual.rows.map((r, y) => (
                <li key={y}>{r.split('').join(' ')}</li>
              ))}
            </ol>
          )}
        </div>
      );
    }
    case 'card':
      return (
        <div className="info-card">
          {visual.title && <div className="info-card-title">{visual.title}</div>}
          <ul>
            {visual.lines.map((l, i) => (
              <li key={i} style={{ paddingLeft: `${(l.indent ?? 0) * 1.6}em` }}>
                {l.text}
              </li>
            ))}
          </ul>
        </div>
      );
    case 'shapes':
      return <ShapesView visual={visual} />;
  }
}

/** 도형 그림 (포스터·픽토그램·로고) */
export function ShapesView({ visual }: { visual: Extract<Visual, { kind: 'shapes' }> }) {
  return (
    <svg className="shapes-view" viewBox={`0 0 ${visual.w} ${visual.h}`} role="img" aria-label={visual.label}>
      {visual.items.map((it, i) => {
        switch (it.t) {
          case 'rect':
            return <rect key={i} x={it.x} y={it.y} width={it.w} height={it.h} rx={it.r ?? 0} fill={it.fill} stroke={it.stroke} strokeWidth={it.sw} />;
          case 'circle':
            return <circle key={i} cx={it.x} cy={it.y} r={it.r} fill={it.fill} stroke={it.stroke} strokeWidth={it.sw} />;
          case 'poly':
            return <polygon key={i} points={it.points} fill={it.fill} stroke={it.stroke} strokeWidth={it.sw} strokeLinejoin="round" />;
          case 'line':
            return <line key={i} x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} stroke={it.stroke} strokeWidth={it.sw ?? 2} strokeLinecap="round" />;
          case 'text':
            return (
              <text key={i} x={it.x} y={it.y} fontSize={it.size} fill={it.fill} textAnchor={it.anchor ?? 'start'} fontWeight={it.weight ?? 700}>
                {it.text}
              </text>
            );
        }
      })}
    </svg>
  );
}
