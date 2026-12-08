/**
 * 캠퍼스 입체감 효과 (3D 엔진 없이 2D 그림에 깊이를 더한다 — docs/DECISIONS.md D14).
 * 빛은 그림과 같이 왼쪽 위에서 온다 → 그림자는 오른쪽 아래로 눕는다.
 * 저사양 기기 부담이 작도록 모두 단순 이미지·트윈만 쓴다. enabled 를 false 로 하면 끈다.
 * 운영체제에서 '동작 줄이기'를 켠 학생에게는 움직이는 효과(흔들림·구름)를 자동으로 끈다.
 */
export const AMBIENCE = {
  /** 나무·정원등의 길게 누운 그림자 (그림 실루엣을 납작하게 눕혀 바닥에 그린다) */
  castShadow: {
    enabled: true,
    color: 0x1b2a38,
    alpha: 0.2,
    /** 그림 높이 대비 그림자 길이 (0.4 = 높이의 40%) */
    length: 0.42,
    /** 그림자 기울기 (도). 클수록 오른쪽으로 눕는다 */
    angleDeg: 52,
    kinds: ['tree', 'tree-round', 'tree-pine', 'tree-ginkgo', 'lamp', 'signpost', 'streetlamp', 'sculpture'] as string[],
  },
  /** 건물 오른쪽 땅에 드리우는 부드러운 그림자 */
  buildingShadow: {
    enabled: true,
    color: '#1b2a38',
    alpha: 0.3,
    /** 오른쪽으로 뻗는 길이 (월드 px) */
    reach: 60,
    /** 그림자 높이 = 건물 표시 높이 × 이 비율 (지붕 깊이만큼만 땅에 닿는다) */
    heightRatio: 0.55,
    blurPx: 8,
  },
  /** 바람에 나무가 살랑이는 효과 (밑동 기준 회전) */
  treeSway: {
    enabled: true,
    angleDeg: 1.4,
    minPeriodMs: 2400,
    maxPeriodMs: 3600,
    /** 캐릭터가 이 거리 안을 지나가면 한 번 더 크게 흔들린다 */
    brushRadius: 46,
    brushAngleDeg: 4,
    kinds: ['tree', 'tree-round', 'tree-pine', 'tree-ginkgo'] as string[],
  },
  /** 캠퍼스 위를 천천히 지나가는 구름 그림자 */
  cloudShadows: {
    enabled: true,
    count: 5,
    color: 0x1b2a38,
    alpha: 0.18,
    minWidth: 520,
    maxWidth: 820,
    /** 초당 이동 (월드 px) */
    speedX: 9,
    speedY: 3,
  },
  /** 화면 위쪽(먼 곳)이 살짝 뿌옇게 — 비스듬히 내려다볼 때 멀어지는 느낌 */
  distanceHaze: {
    enabled: true,
    color: '#eef4f6',
    alpha: 0.5,
    /** 화면 높이 대비 안개 높이 */
    heightRatio: 0.3,
  },
} as const;
