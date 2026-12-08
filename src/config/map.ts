import type { GroundRect, GroundStyle, MapDef, ObstacleDef } from '../core/types';
import { BUILDINGS } from './buildings';

/**
 * 캠퍼스 맵 데이터. 맵 이미지(background.src)를 바꿔도 이 파일의 좌표만 맞추면 된다.
 * 좌표 단위: 월드 픽셀. (0,0) = 맵 왼쪽 위.
 */

const W = 2400;
const H = 1800;

const ground: GroundRect[] = [
  // 큰길
  { kind: 'road', x: 80, y: 650, width: W - 160, height: 70 },
  { kind: 'road', x: 80, y: 1610, width: W - 160, height: 70 },
  { kind: 'road', x: 1165, y: 120, width: 70, height: H - 120 }, // 아래 끝은 정문까지
  { kind: 'road', x: 80, y: 650, width: 70, height: 1030 },
  { kind: 'road', x: W - 150, y: 650, width: 70, height: 1030 },
  // 중앙 동서 보행로
  { kind: 'walkway', x: 150, y: 905, width: W - 300, height: 50 },
  // 중앙 광장
  { kind: 'plaza', x: 930, y: 760, width: 540, height: 380 },
  // AI 연구소 앞마당 (시안): 화단 앞 판석 띠 + 문 앞에서 큰길까지 넓은 판석 길
  { kind: 'plaza', x: 150, y: 540, width: 500, height: 14 },
  { kind: 'plaza', x: 275, y: 530, width: 250, height: 120 },
  // 코딩 연구소 앞: 화단 앞 판석 띠 + 큰길까지 판석 길
  { kind: 'plaza', x: 703, y: 570, width: 430, height: 14 },
  { kind: 'plaza', x: 848, y: 560, width: 140, height: 90 },
  // 나머지 건물 앞: 화단 앞 판석 띠 + 문 앞에서 큰길까지 판석 길
  { kind: 'plaza', x: 1260, y: 570, width: 420, height: 14 }, // 디자인 스튜디오
  { kind: 'plaza', x: 1386, y: 560, width: 140, height: 90 },
  { kind: 'plaza', x: 1750, y: 570, width: 420, height: 14 }, // 미디어 센터
  { kind: 'plaza', x: 1916, y: 560, width: 140, height: 90 },
  { kind: 'plaza', x: 190, y: 1560, width: 420, height: 14 }, // 챌린지 센터
  { kind: 'plaza', x: 332, y: 1550, width: 140, height: 60 },
  { kind: 'plaza', x: 670, y: 1560, width: 420, height: 14 }, // 크리에이터 갤러리
  { kind: 'plaza', x: 810, y: 1550, width: 140, height: 60 },
  { kind: 'plaza', x: 1260, y: 1560, width: 420, height: 14 }, // 마이 스튜디오
  { kind: 'plaza', x: 1400, y: 1550, width: 140, height: 60 },
  { kind: 'plaza', x: 1750, y: 1560, width: 420, height: 14 }, // 크리에이터 마켓
  { kind: 'plaza', x: 1891, y: 1550, width: 140, height: 60 },
  // 연못 (연못 그림 decals.pond 의 돌 테두리 안쪽에 숨는 크기 — 그림이 없을 때만 보임)
  { kind: 'water', x: 1252, y: 1212, width: 176, height: 36 },
];

/**
 * 바닥 재질 (렌더 그림체, 2배 해상도 이미지를 반복해서 깐다 — docs/ASSET_GUIDE.md).
 * 불투명 재질은 용량이 작은 WebP, 투명도가 필요한 연석은 PNG.
 * 배치 좌표는 위 ground 배열이 정하고, 여기서는 재질 이미지와 타일 크기만 정한다.
 * 이미지가 하나라도 없으면 임시 바닥(코드로 그린 그림)을 쓴다.
 */
const surface = (name: string, tile: number, tileH = tile, ext = 'webp') => ({
  textureKey: `ground-${name}`,
  src: `assets/maps/ground/${name}.${ext}`,
  tileWidth: tile,
  tileHeight: tileH,
});

const groundStyle: GroundStyle = {
  surfaces: {
    grass: surface('grass', 512),
    road: surface('road', 256),
    walkway: surface('walkway', 128), // 블록 32×16 (표시 기준)
    plaza: surface('plaza', 256),
    water: surface('water', 256),
    edge: surface('edge', 256, 16, 'png'), // 그림자 투명도가 있어 PNG
  },
  edgedKinds: ['road', 'plaza', 'water'],
  edgeWidth: 10,
  roadCenterLine: { color: 0xffffff, alpha: 0.85, width: 3, dash: 24, gap: 20 },
  // 입구 → 큰길 보행로 (임시 바닥의 건물 앞 보행로와 같은 위치)
  buildingApron: { x: -30, y: -6, width: 60, height: 60 },
  // 시안처럼 약 45° 로 내려다본 느낌 (판석·잔디결이 세로로 납작)
  foreshorten: 0.7,
  curbFace: { height: 5, color: 0x8d969e, alpha: 0.95 },
};

let treeN = 0;
type TreeKind = 'tree' | 'tree-round' | 'tree-pine' | 'tree-ginkgo';
const tree = (x: number, y: number, kind: TreeKind = 'tree'): ObstacleDef => ({
  id: `tree-${++treeN}`,
  kind,
  anchor: { x, y },
  collision: { x: -14, y: -12, width: 28, height: 14 },
});
const bench = (id: string, x: number, y: number): ObstacleDef => ({
  id,
  kind: 'bench',
  anchor: { x, y },
  collision: { x: -36, y: -14, width: 72, height: 16 },
});
const planter = (id: string, x: number, y: number): ObstacleDef => ({
  id,
  kind: 'planter',
  anchor: { x, y },
  collision: { x: -42, y: -18, width: 84, height: 20 },
});

/** 이름 없이 자주 쓰는 조경 소품 (충돌은 그림 아랫부분만) */
let propN = 0;
type DecoKind = 'hedge' | 'flowerbed' | 'bikerack' | 'signpost' | 'picnic' | 'recycle' | 'streetlamp' | 'noticeboard' | 'bush' | 'rocks' | 'drinking' | 'sculpture';
const DECO_FOOT: Record<DecoKind, [number, number]> = {
  hedge: [116, 14], flowerbed: [92, 16], bikerack: [106, 12], signpost: [10, 8], picnic: [84, 22], recycle: [62, 14],
  streetlamp: [12, 8], noticeboard: [56, 8], bush: [56, 12], rocks: [56, 14], drinking: [18, 10], sculpture: [38, 14],
};
const deco = (kind: DecoKind, x: number, y: number): ObstacleDef => {
  const c = DECO_FOOT[kind];
  return { id: `${kind}-${++propN}`, kind, anchor: { x, y }, collision: { x: -c[0] / 2, y: -c[1], width: c[0], height: c[1] } };
};

const lamp = (id: string, x: number, y: number): ObstacleDef => ({
  id,
  kind: 'lamp',
  anchor: { x, y },
  collision: { x: -6, y: -6, width: 12, height: 8 },
});

/**
 * 건물 앞마당 한 벌: 문 앞 판석 길 양옆 잔디에 정원등 2개, 그 바깥에 벤치 2개 (AI 연구소 시안과 같은 구성).
 * doorX = 문 가운데 x, y = 소품이 땅에 닿는 y (큰길 바로 위). 길 폭 140 기준.
 */
const frontYard = (id: string, doorX: number, y: number): ObstacleDef[] => [
  lamp(`lamp-${id}-1`, doorX - 84, y - 2),
  lamp(`lamp-${id}-2`, doorX + 84, y - 2),
  bench(`bench-${id}-1`, doorX - 150, y),
  bench(`bench-${id}-2`, doorX + 150, y),
];

/**
 * 맵 가장자리: 아래쪽은 울타리 + 가운데 정문, 위쪽은 숲 띠 두 줄, 양옆은 침엽수 줄.
 * 울타리 한 칸 = 표시 폭 120 (왼쪽 기둥만 있어 오른쪽으로 이어 붙인다). 정문 자리는 비운다.
 */
const GATE_X = 1200;
const edges = (): ObstacleDef[] => {
  const out: ObstacleDef[] = [];
  const fenceY = H - 14;
  for (let x = 0; x < W; x += 120) {
    if (x + 120 > GATE_X - 105 && x < GATE_X + 105) continue;
    out.push({ id: `fence-${x}`, kind: 'fence', anchor: { x: x + 60, y: fenceY }, collision: { x: -60, y: -10, width: 120, height: 12 } });
  }
  out.push({ id: 'gate', kind: 'gate', anchor: { x: GATE_X, y: fenceY }, collision: { x: -105, y: -12, width: 210, height: 14 } });
  // 정문 가운데 통로는 열어 두되 맵 밖으로는 못 나간다 (world bounds)
  out[out.length - 1].collision = { x: -105, y: -12, width: 70, height: 14 };
  out.push({ id: 'gate-r', kind: 'block', anchor: { x: GATE_X, y: fenceY }, collision: { x: 35, y: -12, width: 70, height: 14 } });
  for (let i = 0; i < 7; i++) out.push({ id: `forest-a${i}`, kind: 'forest', anchor: { x: 190 + i * 370, y: 108 }, collision: { x: -190, y: -20, width: 380, height: 20 } });
  for (let i = 0; i < 7; i++) out.push({ id: `forest-b${i}`, kind: 'forest', anchor: { x: 5 + i * 370, y: 62 }, collision: { x: -190, y: -20, width: 380, height: 20 } });
  for (let y = 300, i = 0; y < H - 60; y += 86, i++) {
    const k = i % 3 === 2 ? 'tree-round' : 'tree-pine';
    out.push(tree(i % 2 ? 46 : 30, y, k), tree(W - (i % 2 ? 46 : 30), y + 43, k));
  }
  return out;
};

const obstacles: ObstacleDef[] = [
  ...edges(),
  // AI 연구소 앞마당: 판석 길 양옆 잔디에 정원등과 벤치 (시안)
  lamp('lamp-ai-1', 256, 604),
  lamp('lamp-ai-2', 544, 604),
  bench('bench-ai-1', 198, 606),
  bench('bench-ai-2', 602, 606),
  // 나머지 건물 앞마당 (문 x 는 config/buildings.ts 의 anchor.x + entrance.x)
  ...frontYard('coding', 914, 624),
  ...frontYard('design', 1456, 624),
  ...frontYard('media', 1986, 624),
  ...frontYard('challenge', 402, 1602),
  ...frontYard('gallery', 880, 1602),
  ...frontYard('mystudio', 1470, 1602),
  ...frontYard('market', 1961, 1602),
  // 광장 대형 디지털 전광판
  { id: 'plaza-screen', kind: 'screen', anchor: { x: 1200, y: 820 }, collision: { x: -130, y: -20, width: 260, height: 22 } },
  bench('bench-1', 1010, 1060),
  bench('bench-2', 1390, 1060),
  bench('bench-3', 1010, 880),
  bench('bench-4', 1390, 880),
  // 광장 중앙 분수 (랜드마크). 화단은 전광판 양옆으로
  { id: 'fountain', kind: 'fountain', anchor: { x: 1200, y: 1010 }, collision: { x: -86, y: -56, width: 172, height: 58 } },
  planter('planter-1', 985, 812),
  planter('planter-2', 1415, 812),
  // 연못 (통과 불가) — 마이 스튜디오 뒤로 가리지 않게 40 위로
  { id: 'pond', kind: 'block', anchor: { x: 1340, y: 1275 }, collision: { x: -112, y: -72, width: 224, height: 72 } },
  // 가로수
  // 가로수: 큰길 아래는 기본 나무와 은행나무를 번갈아, 보행로 아래는 둥근 나무, 맨 뒤는 침엽수 숲
  ...[230, 500, 680, 950, 1450, 1720, 1900, 2170].map((x, i) => tree(x, 790, i % 2 ? 'tree-ginkgo' : 'tree')),
  ...[230, 500, 680, 950, 1450, 1720, 1900, 2170].map((x) => tree(x, 1230, 'tree-round')),
  ...[200, 440, 940, 1460, 1960, 2200].map((x) => tree(x, 220, 'tree-pine')),
  ...[320, 560, 820, 1340, 1580, 1840, 2080].map((x) => tree(x, 190, 'tree-pine')),
  // 보행로 양옆 생울타리 (보행로 바로 위·아래 잔디)
  ...[330, 790, 1610, 2070].flatMap((x) => [deco('hedge', x - 64, 900), deco('hedge', x + 64, 900), deco('hedge', x - 64, 986), deco('hedge', x + 64, 986)]),
  // 잔디밭 꽃밭
  ...[[560, 1100], [1840, 1100], [330, 1100], [2070, 1100]].map(([x, y]) => deco('flowerbed', x, y)),
  // 꽃밭 사이 둥근 나무
  ...[445, 1955].map((x) => tree(x, 1070, 'tree-round')),
  // 광장 옆 자전거 거치대
  deco('bikerack', 860, 1100),
  deco('bikerack', 1540, 1100),
  // 피크닉 테이블·분리수거함·음수대·게시판 (광장과 잔디밭)
  deco('picnic', 700, 1110),
  deco('picnic', 1700, 1110),
  deco('recycle', 962, 1130),
  deco('recycle', 1438, 1130),
  deco('drinking', 1290, 1128),
  deco('noticeboard', 1440, 1000),
  // 큰길 가로등 (큰길 바로 아래 잔디)
  ...[400, 880, 1580, 2040].flatMap((x) => [deco('streetlamp', x, 736), deco('streetlamp', x, 1700)]),
  // 건물 양옆 관목 덤불
  ...[[1470, 570], [1960, 570], [400, 1560], [880, 1560], [1470, 1560], [1960, 1560]].flatMap(([x, y]) => [deco('bush', x - 218, y + 8), deco('bush', x + 218, y + 8)]),
  // 정원 바위·연못가 덤불
  deco('rocks', 200, 1150),
  deco('rocks', 2200, 1150),
  deco('rocks', 1205, 1290),
  deco('bush', 1478, 1272),
  // 캠퍼스 조형물
  deco('sculpture', 1600, 1215),
  deco('sculpture', 815, 1215),
  // 큰길 교차로 안내 표지판
  deco('signpost', 1145, 770),
  deco('signpost', 1142, 1600),
];

export const CAMPUS_MAP: MapDef = {
  id: 'campus-main',
  name: '넥스트 캠퍼스',
  width: W,
  height: H,
  background: { textureKey: 'map-campus', src: null },
  spawn: { x: 1200, y: 1085 },
  walkPadding: 24,
  ground,
  groundStyle,
  obstacles,
  // 연못 그림 (다른 그림과 같은 35° 시점, 앞쪽 돌 앞면이 보임). 아래 water 영역을 덮는다
  decals: [{ id: 'pond', textureKey: 'decal-pond', src: 'assets/maps/decals/pond.png', x: 1225, y: 1200, width: 230, height: 75 }],
  buildingIds: BUILDINGS.map((b) => b.id),
  npcs: [
    {
      id: 'guide',
      name: '캠퍼스 안내원 하늘',
      anchor: { x: 1060, y: 1000 },
      dialogue: [
        '넥스트 캠퍼스에 온 걸 환영해요!',
        '키보드 방향키나 W·A·S·D로 걸을 수 있어요. 태블릿에서는 왼쪽 아래 조이스틱을 쓰세요.',
        '건물 입구 가까이 가면 "들어가기" 버튼이 나타나요.',
        '지금은 캠퍼스를 짓는 중이라 건물 안 활동은 곧 열릴 예정이에요.',
      ],
    },
  ],
};
