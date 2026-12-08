import { useState } from 'react';
import { AVATARS, DEFAULT_AVATAR_ID, getAvatar } from '../../config/characters';
import { GRADES, NICKNAME_RULES } from '../../config/grades';
import { createProfile, saveProfile, validateNickname } from '../../core/profile';
import type { Grade, StudentProfile } from '../../core/types';
import AvatarPreview from '../common/AvatarPreview';

interface Props {
  onCancel: () => void;
  onDone: (p: StudentProfile) => void;
}

const STEPS = ['학년', '별명', '캐릭터'] as const;

export default function StudentSetupScreen({ onCancel, onDone }: Props) {
  const [step, setStep] = useState(0);
  const [grade, setGrade] = useState<Grade | null>(null);
  const [nickname, setNickname] = useState('');
  const [touched, setTouched] = useState(false);
  const [avatarId, setAvatarId] = useState(DEFAULT_AVATAR_ID);

  const selected = getAvatar(avatarId);
  const nickError = validateNickname(nickname);
  const canNext = step === 0 ? grade !== null : step === 1 ? nickError === null : true;

  const next = () => {
    if (!canNext) {
      setTouched(true);
      return;
    }
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    const p = saveProfile(createProfile({ nickname, grade: grade!, avatarId }));
    onDone(p);
  };

  return (
    <main className="setup-screen">
      <form
        className="setup-card"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div className="progress-dots" aria-hidden="true">
          {STEPS.map((s, i) => (
            <i key={s} className={i <= step ? 'on' : ''} />
          ))}
        </div>
        <p className="setup-step-label">
          {step + 1} / {STEPS.length} 단계 · {STEPS[step]}
        </p>

        {step === 0 && (
          <>
            <h1>몇 학년인가요?</h1>
            <p className="setup-help">학년에 맞는 미션이 준비될 거예요. 나중에 바꿀 수 있어요.</p>
            <div className="choice-row" role="group" aria-label="학년 선택">
              {GRADES.map((g) => (
                <button type="button" key={g.value} className="choice" aria-pressed={grade === g.value} onClick={() => setGrade(g.value)}>
                  {g.label}
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1>캠퍼스에서 쓸 별명을 정해요</h1>
            <p className="setup-help">{NICKNAME_RULES.hint}</p>
            <label className="sr-only" htmlFor="nickname">
              별명
            </label>
            <input
              id="nickname"
              className="text-input"
              value={nickname}
              maxLength={NICKNAME_RULES.maxLength}
              autoComplete="off"
              autoFocus
              placeholder="예: 코딩탐험가"
              onChange={(e) => {
                setNickname(e.target.value);
                setTouched(true);
              }}
            />
            {touched && nickError && (
              <p className="field-error" role="alert">
                ⚠ {nickError}
              </p>
            )}
            {!nickError && <p className="field-ok">✓ 사용할 수 있는 별명이에요.</p>}
          </>
        )}

        {step === 2 && (
          <>
            <h1>캐릭터를 골라요</h1>
            <p className="setup-help">캠퍼스에서 나 대신 걸어 다닐 친구예요. 메뉴에서 언제든 바꿀 수 있어요.</p>
            <div className="avatar-picker">
              <figure className="avatar-stage" aria-live="polite">
                <AvatarPreview avatar={selected} scale={2.2} walk />
                <figcaption>{selected.name}</figcaption>
              </figure>
              <div className="avatar-grid" role="group" aria-label="캐릭터 선택">
                {AVATARS.map((a) => (
                  <button
                    type="button"
                    key={a.id}
                    className="choice avatar-choice"
                    aria-pressed={avatarId === a.id}
                    aria-label={`${a.name}${avatarId === a.id ? ' (고름)' : ''}`}
                    onClick={() => setAvatarId(a.id)}
                  >
                    <AvatarPreview avatar={a} scale={1.1} />
                    <span>{a.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="setup-nav">
          <button type="button" className="btn btn-ghost" onClick={() => (step === 0 ? onCancel() : setStep(step - 1))}>
            {step === 0 ? '처음 화면으로' : '이전'}
          </button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={!canNext}>
            {step === STEPS.length - 1 ? '캠퍼스 입장하기' : '다음'}
          </button>
        </div>
      </form>
    </main>
  );
}
