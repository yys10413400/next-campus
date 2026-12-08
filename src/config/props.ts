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
  tree: prop('tree', 130, 191.5, 88, 'assets/props/tree.png'),
  bench: prop('bench', 92, 41.5, 97, 'assets/props/bench.png'),
  lamp: prop('lamp', 11, 60, 16, 'assets/props/lamp.png'),
  planter: prop('planter', 90, 35.5, 92, 'assets/props/planter.png'),
  // 화면(짙은 남색→청록)은 위쪽 약 130px, 그 아래는 기둥. 글자는 화면 가운데에 쓴다
  screen: prop('screen', 300, 197, 220, 'assets/props/screen.png', 68),
  // 조경 소품 (나무 3종은 흔들림·그림자 대상 — config/ambience.ts)
  'tree-round': prop('tree-round', 124, 151, 86, 'assets/props/tree-round.png'),
  'tree-pine': prop('tree-pine', 96, 159, 67, 'assets/props/tree-pine.png'),
  'tree-ginkgo': prop('tree-ginkgo', 124, 179, 82, 'assets/props/tree-ginkgo.png'),
  hedge: prop('hedge', 174, 37, 177, 'assets/props/hedge.png'),
  flowerbed: prop('flowerbed', 100, 32.5, 0, 'assets/props/flowerbed.png'),
  bikerack: prop('bikerack', 220, 59, 216, 'assets/props/bikerack.png'),
  signpost: prop('signpost', 78, 134, 31, 'assets/props/signpost.png'),
  // 광장 중앙 분수 (랜드마크)
  fountain: prop('fountain', 228, 192, 235, 'assets/props/fountain.png'),
  picnic: prop('picnic', 108, 120.5, 110, 'assets/props/picnic.png'),
  recycle: prop('recycle', 94, 58, 96, 'assets/props/recycle.png'),
  streetlamp: prop('streetlamp', 52, 188.5, 32, 'assets/props/streetlamp.png'),
  noticeboard: prop('noticeboard', 96, 85, 90, 'assets/props/noticeboard.png'),
  bush: prop('bush', 68, 29, 71, 'assets/props/bush.png'),
  rocks: prop('rocks', 66, 36, 66, 'assets/props/rocks.png'),
  drinking: prop('drinking', 26, 47, 29, 'assets/props/drinking.png'),
  sculpture: prop('sculpture', 54, 120, 59, 'assets/props/sculpture.png'),
  // 맵 가장자리: 울타리 한 칸(왼쪽 기둥만 있어 이어 붙임), 정문, 숲 띠
  fence: prop('fence', 204, 45, 0, 'assets/props/fence.png'),
  gate: {
    ...prop('gate', 336, 184, 320, 'assets/props/gate.png'),
    sign: { text: 'NEXT CAMPUS', y: 39, maxWidth: 190, fontSize: 18, color: '#0f5b54' },
  },
  forest: prop('forest', 684, 209.5, 0, 'assets/props/forest.png'),
} as const;

export type PropKind = keyof typeof PROP_ART;
