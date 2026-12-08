# NEXT CAMPUS (넥스트 캠퍼스)

초등학교 4~6학년의 AI·코딩·디지털 창작 교육을 위한 **웹 기반 2.5D 교육용 메타버스**입니다.
학생은 가상 창작 캠퍼스를 걸어 다니며 연구소·스튜디오에 들어가 미션을 수행하고, 경험치·코인을 모으고, 자기 공간을 꾸밉니다.
실제 학교 수업용으로 개인이 개발하는 비상업 프로젝트입니다.

> 현재 버전: **v0.1 프로토타입** — 캠퍼스 이동·건물 출입 기반만 있으며, 실제 교육 활동은 아직 없습니다.

**바로 실행:** https://yys10413400.github.io/next-campus/ (설치 없이 브라우저로 열기)

## 실행 방법

필요한 것: [Node.js](https://nodejs.org) 20 이상 (개발 PC에만 필요. 학생 기기는 브라우저만 있으면 됨)

```bash
npm install      # 처음 한 번
npm run dev      # 개발 서버 → 브라우저에서 http://localhost:5173
npm run build    # 배포용 파일을 dist/ 에 생성
npm run preview  # 빌드 결과 미리보기
```

- 충돌 영역 보기: 주소 뒤에 `?debug=1` (예: `http://localhost:5173/?debug=1`)
- `main` 브랜치에 push 하면 GitHub Actions(`.github/workflows/deploy.yml`)가 자동으로 빌드해 GitHub Pages 에 올립니다. (1분 안팎)
- `dist/` 폴더는 Cloudflare Pages 등 다른 무료 정적 호스팅에 올려도 그대로 동작합니다. (서버·DB 불필요)

## 조작

| 기기 | 이동 | 상호작용 | 메뉴 |
|---|---|---|---|
| PC | W A S D / 방향키 | E, 스페이스, 엔터 또는 "들어가기" 버튼 | Esc |
| 태블릿 | 왼쪽 아래 가상 조이스틱 | 오른쪽 아래 버튼 | 오른쪽 위 ☰ |

## 기술 스택

React 19 · TypeScript · Vite · Phaser 4 (2D 게임 엔진) · 순수 CSS(디자인 토큰) · LocalStorage
월 유지비 0원, 유료 API·유료 가입 서비스 없음. 자세한 이유는 [docs/DECISIONS.md](docs/DECISIONS.md).

## 문서

- [CLAUDE.md](CLAUDE.md) — 개발 규칙 (AI 도우미·개발자 공통)
- [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md) — 전체 기획
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — 기술 구조와 데이터 흐름
- [docs/ASSET_GUIDE.md](docs/ASSET_GUIDE.md) — 그래픽 제작 규격서 (좌표·크기·파일 규칙·적용 방법)
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — 디자인 원칙과 임시 토큰
- [docs/ROADMAP.md](docs/ROADMAP.md) — 단계별 개발 계획
- [docs/DECISIONS.md](docs/DECISIONS.md) — 확정 사항 / 미결정 사항

## 개인정보

학생 이름·연락처·생년월일을 받지 않습니다. 별명과 학년만 **이 기기의 브라우저(LocalStorage)** 에 저장되며 어디에도 전송되지 않습니다.
메뉴 또는 선생님 메뉴의 "저장 데이터 초기화"로 언제든 지울 수 있습니다.
