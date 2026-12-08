# 기술 구조 — NEXT CAMPUS v0.1

## 1. 전체 구조

```
┌──────────────────────── 브라우저 ────────────────────────┐
│  React (화면·HUD·팝업)            Phaser (캠퍼스 게임 월드) │
│  src/ui/*                          src/game/*             │
│        │   ▲                          ▲   │               │
│        ▼   │      src/core/events.ts   │   ▼               │
│        └──── bus (이벤트) / touchInput (조이스틱 공유값) ──┘│
│                         │                                  │
│   src/config/* · src/content/*  ← 건물·맵·캐릭터·미션 데이터 │
│                         │                                  │
│   src/core/profile.ts → StorageAdapter → LocalStorage      │
└────────────────────────────────────────────────────────────┘
```

- **React** 는 화면 흐름(타이틀 → 설정 → 캠퍼스 / 선생님 메뉴)과 모든 UI 를 담당한다.
- **Phaser** 는 캠퍼스 화면에서만 생성(`createGame`)되고 떠날 때 파괴된다. 다른 화면에서는 로드되지 않는다(동적 import, 별도 파일).
- 둘은 `bus` 이벤트로만 대화한다. Phaser 가 React 상태를 직접 바꾸거나, React 가 씬 객체를 직접 만지지 않는다.

## 2. 폴더 구조

```
src/
  main.tsx, App.tsx          화면 라우팅 (title | setup | campus | teacher)
  config/                    ← 바꾸기 쉬운 설정 데이터
    buildings.ts             건물 8개: 이름·색·위치·시각 크기·충돌·입구·출구·활동 목록
    map.ts                   맵 크기·바닥·장애물·시작 위치·NPC
    characters.ts            아바타 목록과 스프라이트 규격(프레임 크기·수·속도)
    npcs.ts                  NPC 스프라이트 규격
    game.ts                  이동 속도·카메라·조이스틱 수치
    grades.ts, progression.ts 학년·별명 규칙, 레벨표
    interiors.ts             건물 내부 분위기 (벽·바닥 색, 소품, 내부 그림 경로)
  content/                   ← 교육 콘텐츠
    missions/                미션 등록소(index) + 건물별 미션 데이터 (docs/MISSIONS.md)
    items.ts                 아이템·배지 카탈로그
    externalApps.ts          기존 교육용 웹앱 연결 목록
  core/
    types.ts                 모든 데이터 타입 (서버 테이블 설계의 기준)
    events.ts                React↔Phaser 이벤트 버스
    profile.ts               프로필 생성·검증·저장·초기화 (저장 형식 v3)
    missionProgress.ts       미션 시작·완료 기록, 보상 지급(첫 완료만)
    storage/                 StorageAdapter 인터페이스 + LocalStorage 구현
  game/
    createGame.ts            Phaser 설정 (AUTO 렌더러, 화면 픽셀 밀도 렌더링, Arcade 물리)
    scenes/CampusScene.ts    캠퍼스 씬: 배치·이동·충돌·카메라·상호작용 감지
    systems/                 이동 계산, 애니메이션 등록, 바닥 재질 타일 그리기(groundRenderer), 입체감 효과(ambience: 그림자·나무 흔들림·구름 그림자), 바닥 사다리꼴 원근(perspective: 바닥 카메라 셰이더 + 서 있는 물체 원근 배치)
    placeholders/            최종 그래픽이 없을 때 쓰는 임시 도형 그리기
  ui/
    screens/                 Title, StudentSetup, Campus, BuildingInterior(방 + 미션 보드), Teacher
    missions/                미션 실행기(MissionRunner), 단계 화면(steps/), 그림(MissionVisual), 보상 연출, 로봇 규칙(robotSim)
    hud/                     Hud, VirtualJoystick, InteractButton, NpcDialog
    common/                  ConfirmDialog, AvatarPreview, Icons
  styles/                    tokens.css (디자인 토큰), global.css
public/assets/*              최종 그래픽 리소스 자리 (현재 비어 있음)
```

## 3. 이벤트 목록 (`src/core/events.ts`)

| 이벤트 | 방향 | 내용 |
|---|---|---|
| `game:ready` | 게임→UI | 씬 준비 완료 (로딩 화면 해제) |
| `interact:target` | 게임→UI | 가까운 입구/NPC 가 바뀜 (없으면 null) → 버튼 표시 |
| `interact:key` | 게임→UI | E/스페이스/엔터 입력, 그 순간의 대상 포함 |
| `player:position` | 게임→UI | 1.5초마다(움직였을 때만) 위치 → 프로필에 저장 |
| `input:lock` | UI→게임 | 팝업·건물 내부가 열려 있으면 true → 이동 정지 |
| `game:pause` | UI→게임 | 건물 안(캠퍼스가 가려짐) → 게임 루프 재우기 / 나오면 깨우기 |
| `building:exit` | UI→게임 | 건물에서 나옴 → 그 건물 출구 지점으로 이동 |
| `avatar:change` | UI→게임 | 아바타 변경 |

조이스틱 값은 매 프레임 바뀌므로 이벤트 대신 공유 객체 `touchInput` 으로 전달한다.

## 4. 주요 흐름

**건물 출입**: 씬이 매 프레임 가장 가까운 입구(반경 안)를 찾음 → `interact:target` → React 가 "들어가기" 버튼 표시 → 버튼/E → React 가 `BuildingInterior` 를 위에 덮고 `input:lock(true)`, 방문 기록 저장 → "나가기"/Esc → `building:exit` → 씬이 플레이어를 `anchor + exitPoint` 로 옮김 → `input:lock(false)`.
캠퍼스 씬은 건물 안에 있는 동안에도 파괴되지 않으므로 다시 불러오는 시간이 없다.

**미션**: 미션 보드 "시작" → `MissionRunner` (건물 내부 위에 덮임, `input:lock` 은 건물 안에 있는 동안 계속 true) → "미션 시작하기" 때 `startMission` 저장 → 단계마다 `onSolved` 가 와야 "다음" → 마지막 단계 뒤 `completeMission` (첫 완료면 XP·코인 지급) → 프로필 저장 → 건물 내부의 HUD 가 +N 연출.

**이동**: 키보드(우선) 또는 조이스틱 → `resolveMovement()` 가 대각선 길이를 1로 보정, 4방향 중 큰 축 방향 선택 → Arcade 물리 속도 적용 → 발 위치 충돌 박스가 건물·소품 충돌 영역(Zone)과 충돌.

**앞뒤 렌더링**: 모든 세워진 물체의 `depth = 발(기준점) y`. 캐릭터가 건물 기준선보다 위(뒤)에 있으면 건물이 캐릭터를 가린다. 바닥·그림자는 고정 음수 depth.

## 5. 데이터 저장

- 키 접두사 `nextcampus:v1:` — 같은 주소의 다른 앱 데이터와 분리. 초기화도 이 접두사 키만 지움.
- 시크릿 모드 등 LocalStorage 불가 환경 → 메모리 저장으로 대체(새로고침 시 사라짐, 선생님 메뉴에 경고 표시).
- `StudentProfile.schemaVersion` 으로 형식 변경을 관리, `migrate()` 에서 변환.

## 6. 서버 확장 계획 (v0.3 이후)

- `StorageAdapter` 에 Supabase 구현을 추가하고, 화면 코드는 그대로 둔다. (비동기 API 로 바꿀 때 `profile.ts` 를 async 로 전환)
- 권한: Supabase Auth + Row Level Security. 선생님 계정만 학급·보상·승인 테이블에 쓰기 가능. 학생은 학급 입장 코드 + 별명으로 익명 세션(개인정보 없음).
- 보상(코인·경험치) 지급은 클라이언트가 아니라 서버 함수에서 검증해야 한다 (클라이언트 값은 조작 가능).
- `core/types.ts` 의 타입이 테이블 설계 기준: profiles, classes, missions, mission_progress, inventory, artworks, studio_placements.

## 7. 예상되는 기술적 문제와 대응

| 문제 | 대응 |
|---|---|
| 저사양 기기 성능 | 렌더 배율은 화면 픽셀 밀도를 따르되 최대 2 (`maxRenderScale`), `powerPreference: low-power`, 배경을 한 장의 텍스처로 미리 그림, 오브젝트 수 최소화. 최종 맵 이미지는 4096px 이하 권장 |
| WebGL 미지원 기기 | Phaser.AUTO 로 Canvas 자동 대체 |
| 태블릿 터치·스크롤 | `touch-action: none`, 확대 금지 viewport, 포인터 이벤트 조이스틱 |
| 키 입력이 HTML 버튼과 충돌 | 스페이스·엔터는 Phaser 가 가로채지 않음(capture=false) |
| 브라우저 탭이 백그라운드일 때 | requestAnimationFrame 이 멈춰 게임도 멈춤 (정상 동작) |
| Phaser 번들 크기(~1.4MB, gzip 360KB) | 캠퍼스 진입 시에만 동적 로드. 학교망 첫 로드 몇 초 예상 |
| LocalStorage 기기 종속 | 기기를 바꾸면 기록이 따라가지 않음 → 서버 연동 단계에서 해결 |
