import type { BuildingActivity, BuildingDef, Vec2 } from '../core/types';

/**
 * 캠퍼스 건물 목록.
 * - 이름·설명·활동 목록은 언제든 바뀔 수 있으므로 여기서만 관리한다.
 * - anchor: 건물 정면 아랫변 가운데 (월드 좌표). 모든 상대 좌표의 기준점.
 * - visual 과 collision 은 일부러 분리되어 있다. 이미지를 바꿔도 충돌 영역은 그대로.
 * - 새 건물 추가: 아래 배열에 항목을 넣고 config/map.ts 의 buildingIds 에 id 를 추가한다.
 */

const STD = {
  visual: { width: 300, height: 280 },
  collision: { x: -140, y: -150, width: 280, height: 150 },
  entrance: { x: 0, y: 14, radius: 70 },
  exitPoint: { x: 0, y: 48 },
};

/** 건물 활동 목록. 4번째 값이 true 면 미션으로 열린 활동 (content/missions 에 미션이 있음) — 내부 화면의 '준비 중' 목록에서 빠진다 */
const planned = (items: [string, string, BuildingActivity['aiKind']?, boolean?][]): BuildingActivity[] =>
  items.map(([id, title, aiKind, open]) => ({ id, title, aiKind, status: open ? 'available' : 'planned' }));

function building(
  id: string,
  name: string,
  shortName: string,
  description: string,
  themeColor: string,
  anchor: Vec2,
  activities: BuildingActivity[],
  /** 최종 외관 이미지 경로 (public/ 기준 상대 경로). 없으면 임시 도형. */
  visualSrc: string | null = null,
  /** 최종 그림에 맞춘 크기·충돌·입구·간판 (없으면 STD 규격) */
  art: Partial<Pick<BuildingDef, 'collision' | 'entrance' | 'exitPoint' | 'sign' | 'apron'>> & { width?: number; height?: number } = {},
): BuildingDef {
  const { width, height, ...rest } = art;
  return {
    id,
    name,
    shortName,
    description,
    themeColor,
    anchor,
    visual: { textureKey: `building-${id}`, src: visualSrc, width: width ?? STD.visual.width, height: height ?? STD.visual.height },
    collision: { ...STD.collision },
    entrance: { ...STD.entrance },
    exitPoint: { ...STD.exitPoint },
    enabled: true,
    activities,
    ...rest,
  };
}

export const BUILDINGS: BuildingDef[] = [
  building('ai-lab', 'AI 연구소', 'AI', '인공지능이 어떻게 배우고 판단하는지 실험하는 곳이에요.', '#3a7bd5', { x: 400, y: 540 },
    planned([
      // 생성형 AI·카메라 인식 활동은 두지 않는다 (DECISIONS D26)
      ['prompt', '프롬프트 설계 미션', 'rule-sim', true],
      ['classify', 'AI 데이터 분류와 학습 실험', 'ai-real', true],
      ['wrong-answer', 'AI의 잘못된 답변 찾기', 'rule-sim', true],
      ['bias', '데이터 편향 이해하기', 'rule-sim', true],
      ['decision-tree', '스무고개 AI (의사결정나무)', 'rule-sim', true],
    ]),
    'assets/buildings/ai-lab.png',
    {
      // 시안 구도 (docs/ASSET_GUIDE.md 3·4절): 정면 위주 단층, 이미지 1040×497 → 표시 520×248.5
      width: 520,
      height: 248.5,
      collision: { x: -255, y: -130, width: 510, height: 128 },
      entrance: { x: 0, y: 22, radius: 70 },
      exitPoint: { x: 0, y: 52 },
      // 그림 속 빈 간판 (문 위)
      sign: { x: 1, y: -174, maxWidth: 140, fontSize: 22, color: '#17324d' },
      // 앞마당은 config/map.ts 의 판석 길로 그린다
      apron: null,
    }),
  building('coding-lab', '코딩 연구소', '코딩', '블록코딩부터 게임 만들기까지, 생각을 코드로 옮기는 곳이에요.', '#1f9e8f', { x: 918, y: 570 },
    planned([
      ['blocks', '블록코딩'],
      ['algorithm', '알고리즘', 'rule-sim', true],
      ['if-loop', '조건문과 반복문', 'rule-sim', true],
      ['condition-robot', '조건문 로봇 (만약 ~라면)', 'rule-sim', true],
      ['debugging', '디버깅', 'rule-sim', true],
      ['game-making', '게임 제작'],
      ['external-apps', '교육용 코딩 웹앱 연결'],
    ]),
    'assets/buildings/coding-lab.png',
    {
      // 둥근 건물: 오른쪽 곡면 유리 2층 + 왼쪽 낮은 날개 (AI 연구소의 반듯한 상자와 실루엣을 다르게).
      // 이미지 860×507 → 표시 430×253.5. 오른쪽 세로 큰길(x 1165) 때문에 폭 430, AI 연구소와 간격 43
      width: 430,
      height: 253.5,
      collision: { x: -212, y: -130, width: 424, height: 128 },
      entrance: { x: -4, y: 22, radius: 70 },
      exitPoint: { x: -4, y: 52 },
      sign: { x: -4, y: -132, maxWidth: 82, fontSize: 18, color: '#0f5b54' },
      apron: null,
    }),
  building('design-studio', '디자인 스튜디오', '디자인', '캐릭터, 로고, 포스터를 직접 디자인하는 곳이에요.', '#d9734e', { x: 1470, y: 570 },
    planned([
      ['character', '캐릭터 디자인'],
      ['color-layout', '색상과 레이아웃 (포스터)', 'rule-sim', true],
      ['logo', '픽토그램과 로고', 'rule-sim', true],
      ['poster', '포스터 제작'],
      ['goods', '디지털 굿즈 제작'],
    ]),
    'assets/buildings/design-studio.png',
    {
      // 색 블록 상자가 엇갈려 쌓인 모양 + 큰 원형 창. 이미지 840×480 → 표시 420×240 (docs/ASSET_GUIDE.md 8절 실루엣 표)
      width: 420,
      height: 240,
      collision: { x: -206, y: -130, width: 412, height: 128 },
      entrance: { x: -14, y: 22, radius: 70 },
      exitPoint: { x: -14, y: 52 },
      sign: { x: -14, y: -126, maxWidth: 85, fontSize: 18, color: '#a4471f' },
      apron: null,
    }),
  building('media-center', '미디어 센터', '미디어', '광고와 뉴스를 만들고, 정보를 비판적으로 읽는 곳이에요.', '#8a5cc7', { x: 1960, y: 570 },
    planned([
      ['ad', '광고 기획'],
      ['news', '뉴스 제작'],
      ['storyboard', '스토리보드'],
      ['content', '디지털 콘텐츠 제작'],
      ['fake-news', '가짜 뉴스 판별', 'rule-sim', true],
    ]),
    'assets/buildings/media-center.png',
    {
      // 왼쪽 원통 타워 + 정면 대형 스크린. 이미지 840×504 → 표시 420×252 (docs/ASSET_GUIDE.md 8절 실루엣 표)
      width: 420,
      height: 252,
      collision: { x: -206, y: -130, width: 412, height: 128 },
      entrance: { x: 26, y: 22, radius: 70 },
      exitPoint: { x: 26, y: 52 },
      sign: { x: 26, y: -92, maxWidth: 80, fontSize: 15, color: '#4f2f86' },
      apron: null,
    }),
  building('challenge-center', '챌린지 센터', '챌린지', '방탈출과 암호 해독으로 문제 해결력을 겨루는 곳이에요.', '#c9a227', { x: 400, y: 1560 },
    planned([
      ['escape', '디지털 방탈출'],
      ['logic', '논리력 미션'],
      ['cipher', '암호 해독 (0과 1)', 'rule-sim', true],
      ['parity', '카드 뒤집기 마술 (오류 찾기)', 'rule-sim', true],
      ['problem-solving', '문제 해결'],
      ['coop', '협동 미션'],
    ]),
    'assets/buildings/challenge-center.png',
    {
      // 계단식 2단 + 옥상 깃발·암벽 홀드. 이미지 840×500 → 표시 420×250 (docs/ASSET_GUIDE.md 8절 실루엣 표)
      width: 420,
      height: 250,
      collision: { x: -206, y: -130, width: 412, height: 128 },
      entrance: { x: 2, y: 22, radius: 70 },
      exitPoint: { x: 2, y: 52 },
      sign: { x: 1, y: -128, maxWidth: 75, fontSize: 18, color: '#2a3a6b' },
      apron: null,
    }),
  building('gallery', '크리에이터 갤러리', '갤러리', '친구들의 작품을 감상하고 응원하는 전시관이에요.', '#4f8f5a', { x: 880, y: 1560 },
    planned([
      ['exhibit', '학생 작품 전시'],
      ['view', '친구 작품 감상'],
      ['cheer', '칭찬과 응원'],
      ['class-exhibit', '학급 공동 전시회'],
    ]),
    'assets/buildings/gallery.png',
    {
      // 뾰족 박공지붕 3개 + 삼각 유리창. 이미지 840×516 → 표시 420×258 (docs/ASSET_GUIDE.md 8절 실루엣 표)
      width: 420,
      height: 258,
      collision: { x: -206, y: -130, width: 412, height: 128 },
      entrance: { x: 0, y: 22, radius: 70 },
      exitPoint: { x: 0, y: 52 },
      sign: { x: 0, y: -112, maxWidth: 115, fontSize: 18, color: '#2f5e38' },
      apron: null,
    }),
  building('my-studio', '마이 스튜디오', '스튜디오', '나만의 작업실을 꾸미고 작품과 배지를 전시하는 곳이에요.', '#2c6e9b', { x: 1470, y: 1560 },
    planned([
      ['room', '개인 작업실'],
      ['furniture', '가구·장비 배치'],
      ['wallpaper', '벽지와 바닥 꾸미기'],
      ['my-works', '내 작품 전시'],
      ['trophies', '배지·트로피 진열'],
      ['visit', '친구 방문 (추후)'],
    ]),
    'assets/buildings/my-studio.png',
    {
      // 작은 집 모양 + 다락 창, 원목 포인트. 이미지 840×502 → 표시 420×251 (docs/ASSET_GUIDE.md 8절 실루엣 표)
      width: 420,
      height: 251,
      collision: { x: -206, y: -130, width: 412, height: 128 },
      entrance: { x: 0, y: 22, radius: 70 },
      exitPoint: { x: 0, y: 52 },
      sign: { x: 0, y: -145, maxWidth: 100, fontSize: 20, color: '#1f4f73' },
      apron: null,
    }),
  building('market', '크리에이터 마켓', '마켓', '코인으로 의상, 가구, 장비를 구경하고 고르는 곳이에요.', '#c2566e', { x: 1960, y: 1560 },
    planned([
      ['outfit', '아바타 의상'],
      ['accessory', '액세서리'],
      ['furniture', '가구'],
      ['devices', '컴퓨터·디지털 장비'],
      ['special', '특별 아이템'],
      ['seasonal', '시즌 한정 아이템'],
    ]),
    'assets/buildings/market.png',
    {
      // 톱니 지붕 + 줄무늬 차양 상점가. 이미지 840×456 → 표시 420×228 (docs/ASSET_GUIDE.md 8절 실루엣 표)
      width: 420,
      height: 228,
      collision: { x: -206, y: -130, width: 412, height: 128 },
      entrance: { x: 1, y: 22, radius: 70 },
      exitPoint: { x: 1, y: 52 },
      sign: { x: 0, y: -126, maxWidth: 77, fontSize: 17, color: '#8e2e46' },
      apron: null,
    }),
];

export function getBuilding(id: string): BuildingDef | undefined {
  return BUILDINGS.find((b) => b.id === id);
}
