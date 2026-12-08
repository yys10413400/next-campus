# 수업 사례 조사 → 미션 연결

새 미션은 **선생님들이 실제 초등 수업에서 쓰는 코딩·AI 활동**을 먼저 찾아보고, 그 활동을 게임 안 단계로 옮겨 만든다.
이 문서는 조사한 자료와, 그 자료가 어느 미션이 되었는지 적는다. 새 미션을 만들 때 먼저 여기에 조사 내용을 더한다.

## 1. 조사 방법과 한계 (2026-12-08)
- 교육청 사례집, 국립특수교육원 수업안, 교육 논문(KCI·KOCW), 교사 블로그, 유튜브 수업 영상, 해외 교사용 자료(CS Unplugged, Code.org)를 웹 검색으로 찾았다.
- 인스타그램 게시물은 로그인 없이 검색에 거의 잡히지 않아 직접 확인하지 못했다. 인스타 교사 계정 자료를 쓰려면 링크를 받아 따로 살펴본다.
- 자료 원문을 그대로 옮기지 않는다. 활동의 **아이디어와 구조**만 가져오고 문구·예시는 새로 쓴다.

## 2. 현장에서 많이 쓰는 활동

| 활동 | 현장 자료에서 본 모습 | 핵심 개념 | 학년 |
|---|---|---|---|
| 샌드위치(순서) 놀이 | 아이가 샌드위치 만드는 순서를 적고, 어른이 그대로 따라 하며 모호한 명령을 찾음. "잼을 바른다"는 너무 커서 세부 동작으로 나눠야 함. 순서를 바꿔 고치는 디버깅 질문 | 알고리즘, 순차, 명령을 잘게 나누기, 디버깅 | 3~6 |
| 순서도 | 알고리즘을 순서도로 표현 (시작·처리·판단·끝) | 순차·선택(조건) | 5~6 |
| 디버깅 과제 | 순차·반복·조건 구조별로 틀린 코드 찾기 과제를 수준별로 제시 (조건은 중급) | 디버깅 | 4~6 |
| 엔트리 블록코딩 | 5학년 실과 문제 해결 프로그래밍, 조건 블록(만약 ~라면) | 반복·조건 | 5~6 |
| 점 카드 (이진수) | 1·2·4·8·16 점 카드를 뒤집어 수 만들기 | 0과 1, 이진수 | 4~6 |
| 숫자로 그림 그리기 | 0과 1로 그림을 그리고, 친구 그림을 숫자 암호로 바꿔 맞히기 | 이미지 표현(픽셀) | 5 |
| 카드 뒤집기 마술 (패리티) | 카드 한 장이 뒤집힌 것을 짝수·홀수 줄로 찾기 | 오류 찾기 | 4~6 |
| 스무고개 / 의사결정나무 | 동물 카드를 질문으로 나누며 AI 가 특징으로 판단하는 원리 체험 | 의사결정나무, 특징 | 4~6 |
| 티처블머신·AI for Oceans | 예시에 이름표를 붙여 AI 를 학습시키고, AI 가 틀리는 이유 토론 | 지도학습, 데이터, 편향 | 3~6 |
| AI 윤리 | 생성형 AI 체험 후 개인정보·저작권 토론, 챗봇 사고 사례 | AI 윤리, 개인정보 | 4~6 |

## 3. 미션 연결

| 활동 | 미션 (`src/content/missions/*`) | 상태 |
|---|---|---|
| 반복 블록 | 코딩 연구소 `coding-lab.loop-robot` 반복문으로 로봇 길 찾기 | 있음 |
| 샌드위치 놀이·순서도 | 코딩 연구소 `coding-lab.algorithm` 알고리즘: 로봇 요리사에게 명령하기 | **새로 만듦** |
| 디버깅 과제 | 코딩 연구소 `coding-lab.debugging` 디버깅: 고장 난 로봇 코드 고치기 | **새로 만듦** |
| 스무고개·의사결정나무 | AI 연구소 `ai-lab.decision-tree` 스무고개 AI: 질문으로 분류하기 | **새로 만듦** |
| 점 카드·숫자 그림 | 챌린지 센터 `challenge-center.binary` 0과 1 비밀 암호 | **새로 만듦** |
| 티처블머신·AI for Oceans | AI 연구소 `ai-lab.fruit-sorter` | 있음 |
| AI 윤리·챗봇 오류 | AI 연구소 `ai-lab.wrong-answer`, `ai-lab.prompt-design` | 있음 |
| 카드 뒤집기 마술 | 챌린지 센터 `challenge-center.parity-magic` 카드 뒤집기 마술: 틀린 곳 찾기 | **새로 만듦** |
| 조건문(만약 ~라면) | 코딩 연구소 `coding-lab.condition-robot` 조건문 로봇 (새 단계 `robot-if`) | **새로 만듦** |

### 추가 조사 (2026-12-08)
- 카드 뒤집기 마술: 학생이 5×5 로 카드를 놓으면 교사가 가로·세로 한 줄씩 더해 색 카드를 짝수로 맞추고, 한 장 뒤집힌 카드를 홀수 줄의 교차점으로 찾는다. 바코드·QR코드와 연결해 마무리 (CS Unplugged, CS Field Guide).
- 조건문: 미로 퍼즐로 조건문을 소개하는 수업안, 벽에 닿으면 동작을 바꾸는 엔트리 예제, 로봇 시점에서 방향을 판단하는 웹 미로 도구. 엔트리의 ‘~할 때까지 반복’ + ‘만약 ~라면’ 조합을 미로 로봇으로 옮김.

## 4. 참고한 자료
- 인천광역시교육청, AI리드&워크 사례나눔집 — https://aicei.ice.go.kr/ebook/book/20240229_134749/text.html
- 국립특수교육원, 재미있는 의사결정트리 놀이 — https://www.nise.go.kr/sedu/pw/pw2/pw2_1/page05.html
- 국립특수교육원, 알고리즘을 알아봐요 — https://www.nise.go.kr/sedu/pt/page1_04.html
- 초등 디버깅 과제 개발 연구 (컴퓨터교육학회논문지 2020) — https://koreascience.kr/article/JAKO202023852335453.pdf
- 초등 고학년 AI 언플러그드 활동 설계 — https://www.dbpia.co.kr/journal/articleDetail?nodeId=NODE11144406
- 초등학교 AI 교육 사례 (KOCW) — http://kocw-n.xcache.kinxcdn.com/data/document/2021/keris/kangsinok0712/12.pdf
- 경기도교육청, AI 원리로 배우는 AI 윤리 장학자료 — https://www.goe.go.kr/resource/old/BBSMSTR_000000030127/BBS_202208231144248392.pdf
- 샌드위치 만들기로 배우는 알고리즘 (블로그) — https://blog.swiftcompany.ai/
- 알고리즘 기초 샌드위치 놀이 (유튜브) — https://youtube.com/watch?v=Ov2thQVBf0U
- 5학년 실과 엔트리 수업 자료 (GitHub) — https://github.com/digitalchoco0714/grade5-entry-lessons
- CS Unplugged (오류 찾기·이진수·이미지 표현) — https://www.csunplugged.org/en/topics/error-detection-and-correction/parity-magic/
- Code.org AI for Oceans — https://code.org/oceans , 수업안 https://curriculum.code.org/hoc/plugged/9/
- CS Field Guide, The parity magic trick — https://www.csfieldguide.org.nz/en/chapters/coding-error-control/the-parity-magic-trick/
- Epic Games, 조건문 수업안 (미로 퍼즐) — https://dev.epicgames.com/documentation/fortnite/conditional-statements-lesson-plan-in-fortnite-creative?lang=ko
- 헬로메이플 엔트리 튜토리얼 (벽에 닿으면) — https://www.hellomaple.org/
