import type { AiSampleLook } from '../../core/types';

/** AI 학습 예시 그림 — 모양·색 데이터로 그린다 (이미지 파일 없이). 이름은 옆 글자로 따로 보여 준다. */
export default function SampleIcon({ look, size = 44 }: { look: AiSampleLook; size?: number }) {
  const stroke = 'rgba(23, 50, 77, 0.55)';
  return (
    <svg className="sample-icon" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      {look.shape === 'round' && (
        <>
          <path d="M24 13 C24 9 25 7 27 5" stroke="#6b4a2b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M26 10 C31 5 36 7 37 9 C33 12 29 12 26 10 Z" fill="#4f9a3c" />
          <path
            d="M24 14 C16 9 7 14 8 25 C9 36 16 43 24 41 C32 43 39 36 40 25 C41 14 32 9 24 14 Z"
            fill={look.color}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <ellipse cx="16" cy="22" rx="3" ry="5" fill="#fff" opacity="0.35" />
        </>
      )}
      {look.shape === 'long' && (
        <>
          <path
            d="M9 12 C7 28 18 41 38 38 C41 37 42 35 40 34 C24 35 15 26 14 11 C13 9 10 9 9 12 Z"
            fill={look.color}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M9 12 L10 7 L13 8 L14 11" fill="#6b4a2b" />
        </>
      )}
      {look.shape === 'bunch' && (
        <>
          <path d="M24 10 L24 4 M24 6 C28 3 32 4 33 6" stroke="#6b4a2b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {[
            [16, 15],
            [24, 14],
            [32, 15],
            [12, 23],
            [20, 23],
            [28, 23],
            [36, 23],
            [16, 31],
            [24, 31],
            [32, 31],
            [20, 39],
            [28, 39],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5.2" fill={look.color} stroke={stroke} strokeWidth="1.2" />
          ))}
        </>
      )}
    </svg>
  );
}
