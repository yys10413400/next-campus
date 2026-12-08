# 미션 작성법

미션은 **데이터만으로** 추가한다. 게임 엔진(`src/game/*`)이나 화면 코드(`src/ui/*`)를 고치지 않아도 된다.
화면은 미션 실행기(`src/ui/missions/MissionRunner.tsx`)가 단계 종류(`kind`)를 보고 알아서 그린다.

## 1. 흐름

```
건물 입장 → 미션 보드(학년별로 거른 목록, 완료는 ✓ 아이콘 + "완료했어요")
  → 시작 안내(할 일·시간·활동 방식·보상)  → "미션 시작하기" = 진행 중 저장
  → 단계 1 … 단계 N (문제를 풀어야 "다음" 이 켜짐)
  → 완료 화면: 경험치·코인이 세어 올라감, 레벨이 오르면 "레벨 업!" 배너, HUD 에 +N 표시
  → 저장 (처음 완료할 때만 보상, 다시 하기는 보상 없음)
```

- 진행 기록은 `StudentProfile.missions[미션 id]` (`MissionProgress`)에 `core/missionProgress.ts` → `profile.ts` → `StorageAdapter` 로 저장한다.
- 단계 도중 그만두면 다음에 처음부터 다시 한다 (보드에 "하다가 멈췄어요" + "이어서 하기").
- 틀려도 점수를 깎지 않는다. 틀린 보기는 ✗ 와 문구로 표시하고 다시 고를 수 있다 (능력 단정 점수 금지).

## 2. 새 미션 추가하기

1. `src/content/missions/<건물 id>.ts` 파일을 열거나 새로 만든다 (예: `ai-lab.ts`).
2. `MissionDef` 배열을 export 한다. 형식은 `src/content/missions/index.ts` 의 `EXAMPLE_MISSION` 참고.
3. 새 파일이면 `src/content/missions/index.ts` 의 `REGISTRY` 에 펼쳐 넣는다: `[...CODING_LAB_MISSIONS, ...AI_LAB_MISSIONS]`
4. (선택) 같은 활동이 `config/buildings.ts` 의 "곧 열릴 활동" 목록에 있으면 4번째 값을 `true` 로 바꿔 목록에서 뺀다.
5. `npm run typecheck` — 빠진 칸이나 잘못된 단계 종류는 여기서 잡힌다.

### MissionDef 칸

| 칸 | 내용 |
|---|---|
| `id` | `건물id.짧은-이름` (저장 키라서 **한 번 정하면 바꾸지 않는다** — 바꾸면 완료 기록·보상 기록이 사라진다) |
| `buildingId` | `config/buildings.ts` 의 건물 id |
| `grades` | 보이는 학년 `[4, 5, 6]` |
| `title`, `summary` | 보드에 보이는 제목·한 줄 소개 |
| `aiKind` | `'ai-real'` 실제 AI(브라우저 ML) / `'rule-sim'` 규칙 기반 체험 / `'none'` AI 없음 — 보드·실행기에 태그로 표시 |
| `minutes` | 대략 걸리는 시간(분) |
| `goals` | 시작 안내의 "이 미션에서 할 일" 2~3개 |
| `steps` | 단계 목록 (아래 3절) |
| `outro` | 완료 화면 마무리 한마디 |
| `reward` | `{ xp, coins }` — 처음 완료할 때 한 번만 지급 |
| `runner` | 지금은 `{ type: 'steps' }`. `module`·`external`(외부 웹앱)은 자리만 있음 |

## 3. 단계 종류 (`MissionStep`)

| kind | 하는 일 | 칸 |
|---|---|---|
| `explain` | 읽고 "다음" | `title`, `body`(문단 배열), `visual?` |
| `choice` | 보기 고르기. 정답을 고를 때까지 다시 고름 | `question`, `options[{ text, correct?, feedback? }]`, `explain`(정답 뒤 설명), `visual?` |
| `order` | 보기를 눌러 차례대로 칸에 놓기 (태블릿용으로 끌기 대신 누르기). 화면에서는 섞여 나옴 | `question`, `items`(**정답 순서로** 쓴다), `explain`, `hint?`(두 번 틀리면 보임) |
| `robot-loop` | 반복 상자에 명령 블록을 넣고 횟수를 정해 로봇 실행 (규칙 기반) | `question`, `grid`, `blocks`, `maxBody`, `maxRepeat`, `hint`, `explain` |
| `prompt-build` | 기본 부탁에 조건 카드를 골라 붙여 AI 에게 보내고, 미리 써 둔 답이 어떻게 달라지는지 봄 (규칙 기반). 목표에 필요한 카드만 모두 넣으면 통과 | `question`, `goal`, `base`, `cards[{ id, text, need?, tip? }]`, `answers[{ cards, text }]`, `explain` |
| `train-ai` | 예시에 이름표를 붙여(바구니에 넣어) AI 학습 → 처음 보는 시험 예시로 확인. 시험을 모두 맞히면 통과 | `question`, `labels`, `features`, `given`, `pool`, `minSorted`, `test`, `hint`, `explain` |

| `random` | **다시 할 때마다 다른 문제.** 미션을 시작할 때 `variants` 중 한 묶음을 뽑아 그 자리에 넣는다. 묶음에는 단계를 여러 개 넣을 수 있다 (예: 계단 설명 + 같은 계단 풀기). 묶음 안에 `random` 을 또 넣지는 않는다 | `variants`(단계 배열의 배열) |

- `choice` 보기와 `order` 보기는 할 때마다 순서가 섞인다 (정답 자리를 외우지 않게). 그래서 보기 글에 "위의 보기", "첫 번째 것" 같은 자리 말을 쓰지 않는다.
- 문제 묶음은 한 자리에 **3개 이상** 두는 것을 권한다. 묶음끼리 단계 수가 달라도 된다 (진행 칸 수는 시작할 때 정해진다).
- 처리: `ui/missions/rollSteps.ts`.

`visual`(단계 옆 그림): `robot-grid`(로봇 격자) · `news`(지어낸 기사 카드: 출처·날짜·제목·본문) · `message`(단톡방 메시지) · `ai-chat`(AI 챗봇과 나눈 지어낸 대화: `ask` → `answer`, `note?`).

### 로봇 격자 (`RobotGrid`)
- 칸 좌표: 왼쪽 위가 `(0, 0)`, 오른쪽으로 x, 아래로 y.
- `start: { x, y, dir }` (`dir` = `up | right | down | left`), `goal: { x, y }`, `walls: [{ x, y }]`(바위).
- 성공 = 모든 명령을 마쳤을 때 깃발 칸에 있음. 막힌 칸으로 가면 그 자리에서 멈춤, 깃발을 지나치면 "지나쳤어요".
- 규칙은 `ui/missions/robotSim.ts` (화면과 분리된 순수 계산).
- 정답이 하나로 정해지게 바위를 놓고, `maxBody`(반복 상자 칸 수)를 정답 묶음 길이에 맞춘다.
- 새 격자를 넣으면 `runLoop` 로 모든 묶음·횟수를 돌려 정답이 실제로 있는지 확인한다 (반복 상자 앞뒤를 돌린 묶음도 정답이 될 수 있다 — 괜찮다).

### AI 가르치기 (`train-ai`)
- 예시(`AiSample`) = `{ id, name, look: { shape: 'round' | 'long' | 'bunch', color }, f: 특징 값[], label }`. 그림은 `look` 으로 그린다 (이미지 파일 없음, `ui/missions/SampleIcon.tsx`).
- `f` 는 `features` 와 같은 순서의 0~1 숫자. 예: 과일 = 빨강·노랑·초록·보라·크기·길쭉함.
- `given` = 처음부터 이름표가 붙어 있는 데이터(편향 실험용), `pool` = 학생이 이름표를 붙일 예시(`label` 이 정답), `test` = 학습에 쓰지 않은 시험 예시.
- AI 는 최근접 이웃(1-NN): 시험 예시와 특징 거리가 가장 짧은 학습 예시의 이름표를 따라 한다. 화면에 "가장 닮은 예시"를 함께 보여 줘서 왜 틀렸는지 학생이 찾을 수 있다. 계산은 `ui/missions/aiTrainer.ts`.
- 학생 데이터가 바뀌면 결과가 지워지고 다시 학습해야 한다. 편향 실험은 `given` 을 일부러 치우치게 두고 `minSorted: 0`, 고칠 예시를 `pool` 에 넣는다.
- 데이터를 만들 때 직접 계산해 확인한다: 처음 데이터로는 의도한 시험 예시만 틀리고, 고친 뒤에는 모두 맞아야 한다.

### 프롬프트 조립 (`prompt-build`)
- 프롬프트 = 고른 카드 문구(고른 순서대로, 쉼표로 이음) + `base`. 예: “2학년 동생이 읽을 수 있게 쉬운 말로, 3줄로 짧게 고양이에 대해 써 줘.”
- AI 답 고르기: 고른 카드에 모두 들어 있는 `answers` 중 ① 목표에 없는 카드를 가장 많이 담은 답 ② 카드 수가 가장 많은 답. `cards: []` 인 기본 답을 꼭 하나 둔다. 계산은 `PromptBuildStep.tsx` 의 `pickAnswer`.
- 필요한 카드 3개라면 빈 조합·1개·2개·3개 조합(8개)과 목표에 없는 카드 1개짜리 답을 써 두면 모든 경우가 자연스럽다.
- 통과하지 못하면: 목표에 없는 카드가 있으면 "빼 봐요", 아니면 빠진 카드의 `tip` 을 보여 준다.

## 4. 문구 규칙 (DESIGN_SYSTEM 7절)
- 초4~6학년이 혼자 읽을 수 있게 "~해요"체, 한 문장에 한 가지.
- 틀린 보기의 `feedback` 은 탓하지 않고 **다음에 무엇을 생각할지** 알려준다.
- 기사·메시지·인물은 지어낸 것만 (실제 언론사·기관·인물·상표 이름 금지). 필요하면 `note: '※ 연습을 위해 지어낸 글이에요.'`
- 학생 이름 대신 짧은 가상 이름(민, 하늘, 준 …)을 쓴다.

## 5. 새 단계 종류가 필요할 때 (개발자)
1. `core/types.ts` 의 `MissionStep` 에 종류를 추가한다.
2. `ui/missions/steps/` 에 화면을 만든다. 풀면 `onSolved()` 를 부른다.
3. `MissionRunner.tsx` 의 `StepView` 에 한 줄 추가한다.
4. 이 문서 3절 표에 적는다.

## 6. 건물 내부 그림
- `config/interiors.ts` 의 건물별 `wall`·`floor`·`trim`·`light` 색과 `props`(창문·화면·선반·책상·화분·포스터·게시판·조명·이젤·서버 랙)로 방을 그린다.
- 지금은 8개 건물 모두 그림이 있다: `backdropSrc: 'assets/interiors/<건물 id>.jpg'` (public 기준). 그림이 있으면 소품 대신 그 그림이 깔린다.
- 그림을 바꿀 때는 ASSET_GUIDE 16절 규격(1672×941, 가운데 비우기, 글자 없음)을 따른다.

## 7. 현재 미션
| 건물 | 미션 | 학년 | 방식 | 보상 |
|---|---|---|---|---|
| 코딩 연구소 | 반복문으로 로봇 길 찾기 (6단계: 설명 → 퀴즈 → 곧은 길 실행 → 패턴 설명 → 계단 길 실행 → 정리 퀴즈) | 4~6 | rule-sim | 60 XP, 20 코인 |
| 미디어 센터 | 가짜 뉴스 판별 (5단계: 설명 → 기사 2개 판별 → 확인 순서 맞추기 → 단톡방 상황) | 4~6 | rule-sim | 50 XP, 20 코인 |
| AI 연구소 | AI 가르치기: 과일 분류 로봇 (6단계: 설명 → 특징 퀴즈 → 학습 데이터 만들기 → 틀린 이름표 퀴즈 → 치우친 데이터 고치기 → 정리) | 4~6 | ai-real (최근접 이웃) | 50 XP, 15 코인 |
| AI 연구소 | AI의 잘못된 답 찾기 (6단계: 설명 → 대화 3개에서 틀린 곳 찾기 → 확인 순서 맞추기 → 바르게 쓰기) | 4~6 | rule-sim | 40 XP, 12 코인 |
| AI 연구소 | 프롬프트 설계: AI에게 잘 부탁하기 (5단계: 설명 → 좋은 프롬프트 고르기 → 프롬프트 조립 → 개인정보 퀴즈 → 정리) | 4~6 | rule-sim | 40 XP, 12 코인 |
