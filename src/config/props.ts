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
} as const;

export type PropKind = keyof typeof PROP_ART;
