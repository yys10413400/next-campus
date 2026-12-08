/**
 * NEXT CAMPUS 공통 데이터 타입.
 * 서버(Supabase 등)로 옮길 때도 이 타입을 기준으로 테이블을 설계한다.
 * id 는 모두 문자열(slug 또는 uuid)로 통일한다.
 */

export type Grade = 4 | 5 | 6;

export type Direction = 'down' | 'left' | 'right' | 'up';

export interface Vec2 {
  x: number;
  y: number;
}

/** 축 정렬 사각형. 기준점(anchor)으로부터의 상대 좌표로 쓰일 때가 많다. */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// ───────── 학생 ─────────

/** 학생 프로필 — 실명, 생년월일, 연락처 등 개인정보는 저장하지 않는다. */
export interface StudentProfile {
  schemaVersion: number;
  /** 기기에서 만든 임의 id. 서버 연동 시 서버 발급 id 로 교체 */
  id: string;
  nickname: string;
  grade: Grade;
  avatarId: string;
  /** 활동 경험치 — 레벨 계산에만 사용 (능력 평가 아님) */
  xp: number;
  /** 꾸미기 아이템 구매용 가상 코인 — 현금 결제 없음 */
  coins: number;
  /** 추후 학급 입장 코드로 연결 */
  classCode: string | null;
  visitedBuildings: string[];
  /** 미션 진행 기록 (미션 id → 진행). 보상은 처음 완료할 때 한 번만 준다 (v3~) */
  missions: Record<string, MissionProgress>;
  /** 마지막으로 서 있던 캠퍼스 위치 (발 기준) */
  lastPosition: Vec2 | null;
  createdAt: string;
  updatedAt: string;
}

// ───────── 캐릭터 ─────────

export interface AnimationSpec {
  /** 이 애니메이션이 스프라이트시트 한 줄에서 시작하는 열 번호 */
  startColumn: number;
  frames: number;
  frameRate: number;
  repeat: number; // -1 = 무한 반복
}

export interface CharacterSpriteSpec {
  textureKey: string;
  /** 최종 스프라이트시트 경로. null 이면 임시 도형 캐릭터를 자동 생성 */
  src: string | null;
  frameWidth: number;
  frameHeight: number;
  /** 화면 표시 배율 (이미지 해상도와 화면 크기를 분리) */
  displayScale: number;
  /** 방향별 스프라이트시트 행 번호 */
  rows: Record<Direction, number>;
  animations: {
    idle: AnimationSpec;
    walk: AnimationSpec;
  };
  /** 발 위치를 기준점으로 쓰는 충돌 박스 (월드 픽셀) */
  footBody: { width: number; height: number };
}

export interface AvatarDef {
  id: string;
  name: string;
  /** 임시 캐릭터 색상 (최종 리소스가 오면 sprite.src 로 대체) */
  placeholderColors: { top: string; bottom: string; hair: string };
  sprite: CharacterSpriteSpec;
}

// ───────── 건물 ─────────

export interface BuildingActivity {
  id: string;
  title: string;
  aiKind?: AiKind;
  status: 'planned' | 'available';
}

export interface BuildingDef {
  id: string;
  name: string;
  shortName: string;
  description: string;
  /** 건물별 보조 색상 */
  themeColor: string;
  /** 지면 기준점 = 건물 정면 아랫변의 가운데 (월드 좌표) */
  anchor: Vec2;
  visual: {
    textureKey: string;
    src: string | null;
    /** 화면에 그릴 크기. 충돌 영역과 별개 */
    width: number;
    height: number;
  };
  /** anchor 기준 상대 좌표. 실제로 막히는 영역 */
  collision: Rect;
  /** anchor 기준 상대 좌표. 이 점 근처에서 상호작용 버튼 표시 */
  entrance: { x: number; y: number; radius: number };
  /** 건물에서 나왔을 때 캐릭터가 설 위치 (anchor 기준) */
  exitPoint: Vec2;
  /**
   * 외관 그림에 비워 둔 간판 자리 (anchor 기준 가운데 좌표). 있으면 이름을 간판 위에 쓴다.
   * 없으면 건물 위에 떠 있는 이름표를 쓴다 (임시 도형 건물).
   */
  sign?: { x: number; y: number; maxWidth: number; fontSize: number; color: string };
  /** 입구 앞 보행로 (anchor 기준). 없으면 맵 공통값(groundStyle.buildingApron), null 이면 그리지 않음 */
  apron?: Rect | null;
  enabled: boolean;
  activities: BuildingActivity[];
}

// ───────── 맵 ─────────

export interface ObstacleDef {
  id: string;
  /** 소품 종류 = config/props.ts 의 PROP_ART 키. block 은 그림 없이 막기만 한다 (연못 등) */
  kind:
    | 'tree' | 'tree-round' | 'tree-pine' | 'tree-ginkgo'
    | 'bench' | 'lamp' | 'planter' | 'screen'
    | 'hedge' | 'flowerbed' | 'bikerack' | 'signpost' | 'fountain'
    | 'picnic' | 'recycle' | 'streetlamp' | 'noticeboard' | 'bush' | 'rocks' | 'drinking' | 'sculpture'
    | 'fence' | 'gate' | 'forest'
    | 'block';
  /** 지면 기준점 (발 위치와 같은 개념) */
  anchor: Vec2;
  /** anchor 기준 충돌 영역 */
  collision: Rect;
}

export interface GroundRect extends Rect {
  kind: 'road' | 'walkway' | 'plaza' | 'lawn' | 'water';
}

/**
 * 바닥에 한 장으로 까는 그림 (연못·분수대 바닥 등). 바로 위에서 본 그림을 rect 크기로 늘려 그린다.
 * 바닥 재질 위, 그림자 아래에 그려지고 바닥 원근도 함께 받는다. 이미지가 없으면 그리지 않는다.
 */
export interface GroundDecal extends Rect {
  id: string;
  textureKey: string;
  src: string;
}

/** 바닥 재질 종류. lawn 영역은 grass 재질로 그린다. edge = 도로·광장·연못 가장자리 연석 띠 */
export type SurfaceKind = 'grass' | 'road' | 'walkway' | 'plaza' | 'water' | 'edge';

/** 반복해서 까는 바닥 재질 텍스처 */
export interface SurfaceTexture {
  textureKey: string;
  /** public 기준 경로 (앞에 / 없이). null 이면 임시 바닥을 쓴다 */
  src: string | null;
  /** 타일 한 장이 월드에서 차지하는 크기 (표시 기준 px). 파일은 보통 이 크기의 2배 */
  tileWidth: number;
  tileHeight: number;
}

/** 재질 타일로 바닥을 그릴 때의 설정 */
export interface GroundStyle {
  surfaces: Record<SurfaceKind, SurfaceTexture>;
  /** 가장자리 연석을 두를 영역 종류 */
  edgedKinds: GroundRect['kind'][];
  /** 연석 띠 두께 (월드 px). 영역 바깥쪽에 그린다 */
  edgeWidth: number;
  /** 도로 가운데 점선 */
  roadCenterLine: { color: number; alpha: number; width: number; dash: number; gap: number } | null;
  /** 건물 입구 앞 보행로 (건물 anchor 기준 사각형) */
  buildingApron: Rect | null;
  /**
   * 바닥 원근(세로 압축). 비스듬히 내려다보면 바닥 무늬가 세로로 납작해 보인다.
   * 1 = 바로 위에서 본 것, 0.7 = 약 45° 로 내려다본 느낌. 바닥 재질 타일의 세로 크기에 곱한다.
   */
  foreshorten: number;
  /** 연석의 앞면(남쪽 면) 두께 (월드 px). 비스듬히 볼 때 돌의 옆면이 보이게 한다. 0 = 없음 */
  curbFace: { height: number; color: number; alpha: number };
}

export interface MapDef {
  id: string;
  name: string;
  width: number;
  height: number;
  background: { textureKey: string; src: string | null };
  spawn: Vec2;
  /** 맵 가장자리에서 이동 불가 여백 */
  walkPadding: number;
  ground: GroundRect[];
  /** 바닥 재질 타일 설정. 모든 재질 이미지가 있으면 background 대신 이것으로 바닥을 그린다 */
  groundStyle: GroundStyle;
  /** 바닥에 한 장으로 까는 그림 */
  decals: GroundDecal[];
  obstacles: ObstacleDef[];
  buildingIds: string[];
  npcs: NpcDef[];
}

export interface NpcDef {
  id: string;
  name: string;
  anchor: Vec2;
  dialogue: string[];
}

// ───────── 미션·보상 ─────────

/** 'ai-real' = 브라우저 ML 등 실제 AI, 'rule-sim' = 규칙 기반 시뮬레이션, 'none' = AI 와 무관 */
export type AiKind = 'ai-real' | 'rule-sim' | 'none';

export interface MissionReward {
  xp: number;
  coins: number;
  itemIds?: string[];
  badgeId?: string;
}

/** 로봇 길 찾기 격자. 좌표는 칸 번호 (왼쪽 위 = 0,0) */
export type RobotDir = 'up' | 'right' | 'down' | 'left';
export type RobotCommand = 'forward' | 'left' | 'right';
export interface RobotGrid {
  cols: number;
  rows: number;
  start: { x: number; y: number; dir: RobotDir };
  goal: { x: number; y: number };
  /** 지나갈 수 없는 칸 (바위) */
  walls: { x: number; y: number }[];
}

/** 단계 옆에 함께 보여 줄 그림 (데이터로만 정한다) */
export type MissionVisual =
  | { kind: 'robot-grid'; grid: RobotGrid }
  /** 지어낸 기사 카드. 실제 언론사·인물 이름을 쓰지 않는다 */
  | { kind: 'news'; source: string; date: string; headline: string; body: string; note?: string }
  /** 단톡방·SNS 메시지 한 개 */
  | { kind: 'message'; from: string; text: string }
  /** AI 챗봇과 나눈 지어낸 대화 한 번 (질문 → AI 답) */
  | { kind: 'ai-chat'; ask: string; answer: string; note?: string }
  /** 로봇 격자 + 그 아래 프로그램(명령 목록). 디버깅 문제에서 '어디가 틀렸나' 볼 때 */
  | { kind: 'robot-code'; grid: RobotGrid; program: RobotCommand[]; repeat?: number }
  /** 점 카드(이진수): 왼쪽부터 16·8·4·2·1 처럼 2배씩 줄어드는 카드. 1 = 앞면(점 보임), 0 = 뒷면 */
  | { kind: 'bit-cards'; bits: (0 | 1)[] }
  /** 0·1 로 만든 픽셀 그림. rows 의 각 글자 '1' = 칠한 칸, '0' = 빈칸. showCode 면 옆에 숫자도 보여 준다 */
  | { kind: 'pixels'; rows: string[]; showCode?: boolean; showImage?: boolean }
  /** 글 카드: 제목 + 여러 줄 (의사결정나무 질문표, 목록 등). 줄 앞 칸 수(indent)로 들여쓰기 */
  | { kind: 'card'; title?: string; lines: { text: string; indent?: number }[] }
  /** 도형으로 그린 작은 그림 (포스터·픽토그램·로고). 좌표는 viewBox(w×h) 기준. 이미지 파일 없이 데이터로 그린다 */
  | { kind: 'shapes'; w: number; h: number; label: string; items: ShapeItem[] };

/** shapes 그림의 도형 하나 */
export type ShapeItem =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: string; r?: number; stroke?: string; sw?: number }
  | { t: 'circle'; x: number; y: number; r: number; fill: string; stroke?: string; sw?: number }
  | { t: 'poly'; points: string; fill: string; stroke?: string; sw?: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: string; sw?: number }
  | { t: 'text'; x: number; y: number; text: string; size: number; fill: string; anchor?: 'start' | 'middle' | 'end'; weight?: number };

/** AI 학습 실험에 쓰는 예시 한 개의 모양 (그림은 데이터로 그린다 — 이미지 파일 없음) */
export interface AiSampleLook {
  shape: 'round' | 'long' | 'bunch';
  color: string;
}

/** AI 학습 실험의 예시 데이터 한 개 */
export interface AiSample {
  id: string;
  /** 화면에 보이는 이름 (예: '빨간 사과') */
  name: string;
  look: AiSampleLook;
  /** AI 가 보는 특징 값. 순서는 단계의 features 와 같다 (0~1) */
  f: number[];
  /** 정답 이름표 id. given 에서는 "이미 붙어 있는" 이름표 */
  label: string;
}

/**
 * 미션 단계. kind 로 종류를 고른다 — 새 종류는 ui/missions/steps 에 화면을 하나 추가한다.
 * 모든 문구는 학생이 혼자 읽을 수 있는 "~해요"체.
 */
export type MissionStep =
  /** 설명: 읽고 "다음" */
  | { kind: 'explain'; title: string; body: string[]; visual?: MissionVisual }
  /** 선택형 퀴즈: 정답(correct)을 고를 때까지 다시 고를 수 있다. 틀린 선택지에는 feedback 으로 다음 생각을 돕는다 */
  | {
      kind: 'choice';
      title: string;
      question: string;
      visual?: MissionVisual;
      /** visual 이 있으면 보기 안에 그림을 함께 보여 준다 (그림 고르기) */
      options: { text: string; correct?: boolean; feedback?: string; visual?: MissionVisual }[];
      /** 정답을 고른 뒤 보여 줄 설명 */
      explain: string;
    }
  /** 순서 맞추기: items 는 정답 순서로 쓴다 (화면에서는 섞어서 보여 준다) */
  | { kind: 'order'; title: string; question: string; items: string[]; explain: string; hint?: string }
  /** 반복 블록으로 로봇 움직이기: 반복 안에 블록을 최대 maxBody 개 넣고 횟수를 정해 실행 */
  | {
      kind: 'robot-loop';
      title: string;
      question: string;
      grid: RobotGrid;
      blocks: RobotCommand[];
      maxBody: number;
      maxRepeat: number;
      hint: string;
      explain: string;
    }
  /**
   * 색 고르기: 포스터의 배경색과 글자색을 골라, 글자가 잘 보이는지(명도 대비) 확인한다.
   * 대비 비율(WCAG 방식 계산)이 minRatio 이상이면 통과. 규칙 기반 계산 — AI 아님.
   */
  | {
      kind: 'contrast-pick';
      title: string;
      question: string;
      /** 미리 보기 포스터의 제목·작은 글 */
      poster: { title: string; sub: string };
      colors: { name: string; hex: string }[];
      minRatio: number;
      hint: string;
      explain: string;
    }
  /**
   * 조건문 로봇: '깃발에 닿을 때까지 반복 { 만약 앞이 막혔다면 [then] 아니면 [else] }'.
   * 학생은 then·else 칸에 명령 블록을 하나씩 고른다. 반복 횟수는 세지 않는다 (엔트리의 '~할 때까지 반복').
   */
  | {
      kind: 'robot-if';
      title: string;
      question: string;
      grid: RobotGrid;
      blocks: RobotCommand[];
      hint: string;
      explain: string;
    }
  /**
   * 칸 고르기: 카드 격자('1' = 색 면, '0' = 뒷면)에서 정답 칸 하나를 누른다 (카드 뒤집기 마술 등).
   * extraLine 이면 마지막 줄·마지막 칸을 '마술사가 더한 카드'로 살짝 다르게 보여 준다.
   */
  | {
      kind: 'pick-cell';
      title: string;
      question: string;
      rows: string[];
      answer: { x: number; y: number };
      extraLine?: boolean;
      /** 틀린 칸을 눌렀을 때 덧붙이는 말 */
      retry?: string;
      hint: string;
      explain: string;
    }
  /**
   * AI 가르치기: 예시에 이름표를 붙여(분류) AI 를 학습시키고, 처음 보는 시험 예시로 확인한다.
   * AI 는 "가장 닮은 예시"를 찾아 그 이름표를 따라 한다 (최근접 이웃, ui/missions/aiTrainer.ts).
   * 시험 예시를 모두 맞히면 통과.
   */
  | {
      kind: 'train-ai';
      title: string;
      question: string;
      labels: { id: string; name: string }[];
      /** AI 가 보는 특징 이름 (화면 설명용, AiSample.f 와 같은 순서) */
      features: string[];
      /** 이미 이름표가 붙어 있는 학습 데이터 (없으면 빈 배열) */
      given: AiSample[];
      /** 학생이 이름표를 붙일 예시. label 이 정답 */
      pool: AiSample[];
      /** 학습 전에 최소 몇 개를 분류해야 하는지 */
      minSorted: number;
      /** 학습에 쓰지 않은 시험 예시. label 이 정답 */
      test: AiSample[];
      hint: string;
      explain: string;
    }
  /**
   * 프롬프트 조립: 기본 부탁(base)에 조건 카드를 골라 붙여 AI 에게 보낸다 (규칙 기반 — 답은 미리 써 둔 것).
   * 목표에 필요한 카드(need)를 모두 넣고, 필요 없는 카드는 빼면 통과.
   * AI 답 고르기: 고른 카드에 모두 들어 있는 answers 중, 목표에 없는 카드를 가장 많이 담은 답 → 카드 수가 가장 많은 답.
   * cards: [] 인 답이 기본 답이다 (꼭 하나 둔다).
   */
  | {
      kind: 'prompt-build';
      title: string;
      question: string;
      /** 만들어야 할 결과 (학생에게 보이는 목표) */
      goal: string;
      /** 조건 없이 보내는 기본 부탁. 예: '고양이에 대해 써 줘.' */
      base: string;
      cards: { id: string; text: string; need?: boolean; /** need 카드가 빠졌을 때 보여 줄 생각거리 */ tip?: string }[];
      answers: { cards: string[]; text: string }[];
      explain: string;
    };

/**
 * 미션에 쓰는 단계: 보통 단계이거나, 여러 묶음 중 하나를 그때그때 뽑는 'random' 단계.
 * random: 미션을 시작할 때마다 variants 중 한 묶음(단계 1개 이상)을 골라 그 자리에 넣는다.
 * 다시 해도 같은 문제만 나오지 않게 한다. 묶음 안에 random 을 또 넣을 수는 없다.
 */
export type MissionStepDef = MissionStep | { kind: 'random'; variants: MissionStep[][] };

export interface MissionDef {
  id: string;
  buildingId: string;
  grades: Grade[];
  title: string;
  /** 미션 목록에 보이는 한 줄 소개 */
  summary: string;
  /** 실제 AI 사용 여부 — 화면에 표시한다 */
  aiKind: AiKind;
  /** 대략 걸리는 시간 (분) */
  minutes: number;
  /** 시작 안내: 이 미션에서 배우는 것 (2~3개) */
  goals: string[];
  /** 진행 단계. runner 가 steps 일 때 쓴다 (random 단계는 시작할 때 하나로 정해진다) */
  steps: MissionStepDef[];
  /** 완료 화면의 마무리 한마디 */
  outro: string;
  reward: MissionReward;
  /** 활동 실행 방식: 데이터 단계(steps), 내장 모듈, 외부 교육용 웹앱 */
  runner:
    | { type: 'steps' }
    | { type: 'module'; moduleId: string }
    | { type: 'external'; url: string; openIn: 'iframe' | 'newTab' };
}

export interface MissionProgress {
  missionId: string;
  status: 'not-started' | 'in-progress' | 'completed';
  startedAt?: string;
  completedAt?: string;
  /** 완료한 횟수 (다시 하기 포함). 보상은 첫 완료 때만 */
  timesCompleted?: number;
}

// ───────── 건물 내부 ─────────

/** 내부 그림이 없을 때 그리는 간단한 소품 */
export interface InteriorProp {
  kind: 'window' | 'screen' | 'shelf' | 'desk' | 'plant' | 'poster' | 'board' | 'lamp' | 'easel' | 'rack';
  /** 가로 위치 (방 왼쪽 0 ~ 오른쪽 100, 소품 가운데) */
  x: number;
  /** 폭 (방 폭 대비 %) */
  w: number;
  color?: string;
}

export interface InteriorDef {
  buildingId: string;
  /** 건물 안 분위기 한 줄 (방 이름표 아래) */
  tagline: string;
  /** 최종 내부 그림 (public/ 기준 경로). null 이면 아래 색·소품으로 그린다 */
  backdropSrc: string | null;
  wall: string;
  floor: string;
  /** 벽 아래 띠·간판 색 */
  trim: string;
  /** 창 너머·조명 빛 색 */
  light: string;
  props: InteriorProp[];
}

export interface ItemDef {
  id: string;
  category: 'outfit' | 'accessory' | 'furniture' | 'device' | 'special' | 'seasonal';
  name: string;
  price: number;
  iconKey: string;
  iconSrc: string | null;
}

export interface InventoryEntry {
  itemId: string;
  count: number;
  acquiredAt: string;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  iconSrc: string | null;
}

export interface ArtworkMeta {
  id: string;
  ownerId: string;
  title: string;
  buildingId: string;
  createdAt: string;
  status: 'draft' | 'submitted' | 'approved';
}

export interface StudioPlacement {
  itemId: string;
  x: number;
  y: number;
  layer: 'floor' | 'wall' | 'furniture';
}
