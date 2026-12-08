/**
 * 캠퍼스 소품 그림 (나무·벤치·정원등·화단·전광판).
 * - width/height: 게임 화면에 그릴 크기 (월드 px). 이미지 파일은 보통 이 크기의 2배로 만든다.
 * - src 가 null 이거나 파일을 못 읽으면 src/game/placeholders 의 임시 도형을 같은 크기로 그린다.
 * - 기준점은 아랫변 가운데 (ObstacleDef.anchor = 땅에 닿는 점).
 */
export interface PropArt {
  textureKey: string;
  src: string | null;
  width: number;
  height: number;
  /** 바닥 그림자 타원 폭 (0 = 그림자 없음) */
  shadowWidth: number;
  /** 전광판처럼 그림 위에 글자를 쓸 때: 글자 가운데의 높이 (그림 윗변에서 아래로, 월드 px) */
  textCenterY?: number;
  /** 정문처럼 그림 속 빈 간판에 고정 글자를 쓸 때 (x 는 가운데 기준, y 는 그림 윗변에서 아래로) */
  sign?: { text: string; y: number; maxWidth: number; fontSize: number; color: string };
}

const prop = (kind: string, width: number, height: number, shadowWidth: number, src: string | null = null, textCenterY?: number): PropArt => ({
  textureKey: `prop-${kind}`,
  src,
  width,
  height,
  shadowWidth,
  textCenterY,
});

export const PROP_ART = {
  tree: prop('tree', 104, 153.5, 70, 'assets/props/tree.png'),
  bench: prop('bench', 80, 36.5, 84, 'assets/props/bench.png'),
  lamp: prop('lamp', 11, 60, 16, 'assets/props/lamp.png'),
  planter: prop('planter', 90, 35.5, 92, 'assets/props/planter.png'),
  // 화면(짙은 남색→청록)은 위쪽 약 130px, 그 아래는 기둥. 글자는 화면 가운데에 쓴다
  screen: prop('screen', 300, 197, 220, 'assets/props/screen.png', 68),
  // 조경 소품 (나무 3종은 흔들림·그림자 대상 — config/ambience.ts)
  'tree-round': prop('tree-round', 96, 117, 66, 'assets/props/tree-round.png'),
  'tree-pine': prop('tree-pine', 66, 109, 46, 'assets/props/tree-pine.png'),
  'tree-ginkgo': prop('tree-ginkgo', 100, 144.5, 66, 'assets/props/tree-ginkgo.png'),
  hedge: prop('hedge', 120, 25.5, 122, 'assets/props/hedge.png'),
  flowerbed: prop('flowerbed', 100, 32.5, 0, 'assets/props/flowerbed.png'),
  bikerack: prop('bikerack', 110, 29.5, 108, 'assets/props/bikerack.png'),
  signpost: prop('signpost', 46, 79, 18, 'assets/props/signpost.png'),
  // 광장 중앙 분수 (랜드마크)
  fountain: prop('fountain', 190, 160, 196, 'assets/props/fountain.png'),
  picnic: prop('picnic', 90, 100.5, 92, 'assets/props/picnic.png'),
  recycle: prop('recycle', 65, 40.5, 66, 'assets/props/recycle.png'),
  streetlamp: prop('streetlamp', 30, 108.5, 18, 'assets/props/streetlamp.png'),
  noticeboard: prop('noticeboard', 60, 53, 56, 'assets/props/noticeboard.png'),
  bush: prop('bush', 60, 25.5, 62, 'assets/props/bush.png'),
  rocks: prop('rocks', 60, 32.5, 60, 'assets/props/rocks.png'),
  drinking: prop('drinking', 22, 40, 24, 'assets/props/drinking.png'),
  sculpture: prop('sculpture', 40, 89, 44, 'assets/props/sculpture.png'),
  // 맵 가장자리: 울타리 한 칸(왼쪽 기둥만 있어 이어 붙임), 정문, 숲 띠
  fence: prop('fence', 120, 26.5, 0, 'assets/props/fence.png'),
  gate: {
    ...prop('gate', 210, 115, 200, 'assets/props/gate.png'),
    sign: { text: 'NEXT CAMPUS', y: 24, maxWidth: 120, fontSize: 11, color: '#0f5b54' },
  },
  forest: prop('forest', 380, 116.5, 0, 'assets/props/forest.png'),
} as const;

export type PropKind = keyof typeof PROP_ART;
