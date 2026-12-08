import { useEffect, useRef } from 'react';
import type { NpcDef } from '../../core/types';

export default function NpcDialog({ npc, line, onNext }: { npc: NpcDef; line: number; onNext: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => btn.current?.focus(), [line]);
  const last = line >= npc.dialogue.length - 1;
  return (
    <div className="panel dialog" role="dialog" aria-label={`${npc.name}의 말`}>
      <div className="dialog-name">{npc.name}</div>
      <div className="dialog-text">{npc.dialogue[line]}</div>
      <div className="dialog-foot">
        <span>
          {line + 1} / {npc.dialogue.length}
        </span>
        <button ref={btn} className="btn btn-primary" onClick={onNext}>
          {last ? '닫기' : '다음'}
        </button>
      </div>
    </div>
  );
}
