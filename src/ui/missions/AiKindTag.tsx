import type { AiKind } from '../../core/types';

const LABEL: Record<AiKind, { text: string; cls: string; help: string }> = {
  'ai-real': { text: '실제 AI 사용', cls: 'tag-ai', help: '이 기기 안에서 실제 인공지능이 동작해요.' },
  'rule-sim': { text: '규칙 기반 체험', cls: 'tag-sim', help: '실제 AI가 아니라, 정해 둔 규칙대로 움직이는 체험이에요.' },
  none: { text: 'AI 없는 활동', cls: 'tag-none', help: '인공지능을 쓰지 않는 활동이에요.' },
};

/** 실제 AI 활동과 규칙 기반 시뮬레이션을 화면에서 구분해 보여 준다 (CLAUDE.md 구조 규칙). */
export default function AiKindTag({ kind, withHelp = false }: { kind: AiKind; withHelp?: boolean }) {
  const l = LABEL[kind];
  return (
    <>
      <span className={`tag ${l.cls}`}>{l.text}</span>
      {withHelp && <span className="tag-help">{l.help}</span>}
    </>
  );
}
