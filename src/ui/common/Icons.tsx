/** 임시 아이콘 (최종 아이콘은 public/assets/ui 로 교체 예정). 장식용이므로 aria-hidden. */
export const CoinIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#e2b33c" stroke="#9a7413" strokeWidth="2" />
    <text x="12" y="16.5" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6b4f0a">C</text>
  </svg>
);

export const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <rect x="3" y="5" width="18" height="2.5" />
    <rect x="3" y="11" width="18" height="2.5" />
    <rect x="3" y="17" width="18" height="2.5" />
  </svg>
);
