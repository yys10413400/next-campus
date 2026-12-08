import { useState } from 'react';
import type { MissionStep } from '../../../core/types';

type Step = Extract<MissionStep, { kind: 'prompt-build' }>;

/** 고른 카드로 미리 써 둔 답 하나를 고른다 (types.ts 의 prompt-build 설명 참고). */
export function pickAnswer(step: Step, picked: string[]): string {
  const extra = new Set(step.cards.filter((c) => !c.need).map((c) => c.id));
  let best = step.answers.find((a) => a.cards.length === 0);
  let bestScore = -1;
  for (const a of step.answers) {
    if (!a.cards.every((id) => picked.includes(id))) continue;
    const score = a.cards.filter((id) => extra.has(id)).length * 100 + a.cards.length;
    if (score > bestScore) {
      best = a;
      bestScore = score;
    }
  }
  return best?.text ?? '';
}

/** 프롬프트 조립: 조건 카드를 골라 붙이고 AI 에게 보내 답이 어떻게 달라지는지 본다 (규칙 기반 체험). */
export default function PromptBuildStep({ step, onSolved }: { step: Step; onSolved: () => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [sent, setSent] = useState<string[] | null>(null);

  const need = step.cards.filter((c) => c.need);
  const solvedNow = (ids: string[]) => need.every((c) => ids.includes(c.id)) && ids.every((id) => step.cards.find((c) => c.id === id)?.need);
  const solved = !!sent && solvedNow(sent);

  const toggle = (id: string) => {
    if (solved) return;
    setSent(null);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const send = () => {
    setSent(picked);
    if (solvedNow(picked)) onSolved();
  };

  const cardText = (id: string) => step.cards.find((c) => c.id === id)?.text ?? '';
  const prompt = picked.length ? `${picked.map(cardText).join(', ')} ${step.base}` : step.base;
  const missing = sent ? need.filter((c) => !sent.includes(c.id)) : [];
  const extra = sent ? sent.filter((id) => !step.cards.find((c) => c.id === id)?.need) : [];

  return (
    <div className="step-main prompt-step">
      <p className="step-question">{step.question}</p>
      <p className="prompt-goal">
        <b>목표</b> {step.goal}
      </p>

      <div className="prompt-cards" role="group" aria-label="프롬프트에 붙일 조건 카드">
        {step.cards.map((c) => {
          const on = picked.includes(c.id);
          return (
            <button key={c.id} className={`prompt-card${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(c.id)} disabled={solved}>
              <span className="prompt-card-mark" aria-hidden="true">
                {on ? '✓' : '+'}
              </span>
              {c.text}
            </button>
          );
        })}
      </div>

      <div className="prompt-compose">
        <span className="prompt-label">내 프롬프트</span>
        <p className="prompt-text">“{prompt}”</p>
        {!solved && (
          <button className="btn btn-primary" onClick={send}>
            AI에게 보내기
          </button>
        )}
      </div>

      {sent && (
        <div className="ai-chat prompt-reply" aria-live="polite">
          <div className="ai-chat-row is-ai">
            <span className="ai-chat-who" aria-hidden="true">
              AI
            </span>
            <span className="sr-only">AI의 답</span>
            <div className="ai-chat-bubble">
              {pickAnswer(step, sent)
                .split('\n')
                .map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
            </div>
          </div>
        </div>
      )}

      <div className="step-feedback" aria-live="polite">
        {solved && (
          <p className="fb fb-ok">
            <b>✓ 목표에 딱 맞는 답이 나왔어요!</b> {step.explain}
          </p>
        )}
        {sent && !solved && (
          <p className="fb fb-retry">
            <b>✗ 목표와 조금 달라요.</b>{' '}
            {extra.length > 0
              ? `‘${cardText(extra[0])}’ 조건은 목표와 맞지 않아요. 카드를 다시 눌러 빼 봐요.`
              : (missing[0]?.tip ?? '목표를 다시 읽고 빠진 조건을 찾아봐요.')}
          </p>
        )}
      </div>
    </div>
  );
}
