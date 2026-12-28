# AGENTS.md — 업무 말투 변환기 (BizTalk Tone Converter)

이 문서는 `biztalk_antigravity` 프로젝트에서 **Antigravity**가 코드 작성, 리뷰, 리팩토링 및 환경 구성을 수행할 때 반드시 따라야 할 프로젝트 개요와 작업 규칙을 정의합니다.

---

## 1. 프로젝트 개요

- **프로젝트명**: 업무 말투 변환기 (`biztalk_antigravity`)
- **목적**: 사용자가 입력한 일상적·구어체 문장을 수신 대상에 맞는 적절한 비즈니스 말투로 자동 변환하는 웹 서비스 (One Day 바이브 코딩 실습 프로젝트)
- **수신 대상 (4종)**:
  - `boss`: 상사 / 임원 (격식 있는 경어체, 공손하고 간결한 어조)
  - `colleague`: 타팀 동료 (정중하고 협조적인 업무 어조)
  - `client`: 고객 / 외부 (친절하고 신뢰감을 주는 서비스 어조)
  - `team`: 팀 내 동료 (간결하고 실무적인 어조)

### 기술 스택
| 영역 | 기술 | 비고 |
|------|------|------|
| 프론트엔드 | HTML5, CSS3, Vanilla JavaScript (ES6+) | 프레임워크 미사용 |
| 백엔드 | Python 3.11+, FastAPI, Uvicorn | Pydantic 스키마, Swagger UI(`/docs`) |
| AI 연동 | LangChain (`langchain`, `langchain-upstage`) | Upstage Solar-Pro4 (`ChatUpstage`) |
| 환경 변수 | `python-dotenv` | `.env` 내 `UPSTAGE_API_KEY` 관리 |
| 배포 | GitHub + Vercel | 프론트엔드 및 백엔드 배포 |

---

## 2. 현재 저장소 구조 및 목표 구조

### 현재 존재하는 주요 파일
```text
biztalk_antigravity/
├── .agents/
│   ├── mcp_config.json                 # github, context7, playwright MCP 설정
│   └── skills/
│       ├── frontend-design/SKILL.md    # UI/UX 디자인 가이드라인
│       └── karpathy-guidelines/SKILL.md# LLM 코딩 실수 방지 가이드라인
├── .venv/                              # Python 3.12 가상환경 (의존성 설치 완료)
├── backend/
│   ├── main.py                         # FastAPI 앱, CORS, /health, 정적 페이지 서빙
│   ├── models/
│   │   ├── __init__.py
│   │   └── schemas.py                  # Pydantic 요청/응답 스키마
│   ├── prompts/
│   │   ├── __init__.py
│   │   └── templates.py                # 수신 대상별 시스템 프롬프트
│   ├── routers/
│   │   ├── __init__.py
│   │   └── convert.py                  # POST /api/convert 라우터
│   ├── services/
│   │   ├── __init__.py
│   │   └── tone_converter.py           # LangChain + Upstage Solar-Pro4 연동
│   └── requirements.txt                # 의존성 패키지 목록
├── frontend/
│   ├── index.html                      # 메인 UI
│   ├── css/
│   │   └── style.css                   # 스타일시트
│   └── js/
│       └── app.js                      # API 호출 및 DOM 제어
├── plans/
│   ├── step2_backend.md                # STEP 2 백엔드 구현 계획서
│   └── step3_frontend.md               # STEP 3 프론트엔드 구현 계획서
├── test_results/
│   ├── frontend/                       # 프론트엔드 검증 캡처
│   └── swagger/                        # Swagger UI API 테스트 보고서 및 캡처
├── .env                                # 환경 변수 (Git 추적 제외)
├── .gitignore                          # Git 제외 목록 (.env, .venv/ 등 포함)
├── AGENTS.md                           # 프로젝트 개요 및 Antigravity 작업 규칙
├── 개요서_업무말투변환기.md             # 서비스 개요 및 실습 흐름
├── PRD_업무말투변환기.md                # 상세 요구사항, API 명세, 구현 순서
└── 03_cu.jpg                           # 참고 이미지
```

### 목표 디렉토리 구조 (`PRD_업무말투변환기.md` 기준)
```text
biztalk_antigravity/
├── .venv/                              # Python 가상환경
├── backend/
│   ├── main.py                         # FastAPI 앱, CORS, 정적 파일 라우팅
│   ├── routers/convert.py              # POST /api/convert 라우터
│   ├── services/tone_converter.py      # LangChain + Upstage Solar-Pro4 연동
│   ├── prompts/templates.py            # 수신 대상별 시스템 프롬프트
│   ├── models/schemas.py               # Pydantic 요청/응답 모델
│   └── requirements.txt                # 의존성 패키지 목록
├── frontend/
│   ├── index.html                      # 메인 UI
│   ├── css/style.css                   # 스타일시트
│   └── js/app.js                       # API 호출 및 DOM 제어
├── .env
├── .gitignore
├── AGENTS.md
├── 개요서_업무말투변환기.md
└── PRD_업무말투변환기.md
```

---

## 3. 핵심 개발 및 행동 규칙 (Antigravity Rules)

### 3-1. 바이브 코딩 3원칙 (`PRD_업무말투변환기.md`)
1. **완료 기준 우선 (Scope Discipline)**
   - `PRD_업무말투변환기.md`의 완료 체크리스트와 명시된 요구사항만 구현한다.
   - **제외 기능 임의 구현 금지**: 로그인/회원 기능, 변환 이력 DB 저장, 과도한 디자인 고도화, 복잡한 에러 재시도 로직 등 요청되지 않은 기능은 추가하지 않는다.
2. **조사 먼저, 구현 나중 (Research Before Coding)**
   - `langchain-upstage`, `ChatUpstage`, FastAPI, Vercel 배포 설정 등 외부 라이브러리·API를 연동하기 전에 최신 공식 문서나 `context7` MCP를 통해 정확한 패키지 버전, 모델명, 사용법을 먼저 확인한 뒤 구현한다.
3. **버그 분석 먼저, 수정 나중 (Root Cause First)**
   - 오류 발생 시 코드를 임의로 수정하지 말고, 먼저 원인(예: CORS, 스키마 불일치, API 키 누락 등)을 분석·설명한 뒤 수정을 진행한다.

### 3-2. Karpathy Guidelines 준수 (`.agents/skills/karpathy-guidelines/SKILL.md`)
- **Think Before Coding**: 추측하지 말고 가정을 명시한다. 해석이 여러 개거나 요구사항이 모호하면 구현 전에 질문한다.
- **Simplicity First**: 문제를 해결하는 최소한의 단순한 코드만 작성한다. 1회성 코드에 대한 불필요한 추상화나 요청되지 않은 설정 옵션을 만들지 않는다.
- **Surgical Changes**: 요청과 직접 관련된 코드만 수정한다. 주변 코드·주석·포맷을 임의로 변경하지 않으며, 자신의 변경으로 생긴 미사용 import/변수만 정리한다.
- **Goal-Driven Execution**: 작업 전 검증 가능한 완료 기준(예: `/health` 200 응답, `POST /api/convert` 정상 변환, UI 버튼 동작 확인 등)을 세우고 검증한다.

### 3-3. 프론트엔드 구현 원칙 (`.agents/skills/frontend-design/SKILL.md`)
- Vanilla HTML/CSS/JS 환경에서 작업하며, PRD의 "핵심 기능 우선" 범위를 해치지 않는 선에서 깔끔하고 일관된 UI, 명확한 한국어 레이블, 반응형 레이아웃, 접근성(포커스 표시 등)을 갖춘다.
- 사용자가 직접 UI 디자인 방향을 지정한 경우 이를 최우선으로 따른다.

### 3-4. API 및 아키텍처 규약
- **엔드포인트**:
  - `GET /health` → `{"status": "ok"}`
  - `POST /api/convert` → 요청 `{ "text": str, "target_audience": "boss" | "colleague" | "client" | "team" }`, 응답 `{ "converted_text": str, "target_audience": str, "original_text": str }`
  - `GET /docs` → FastAPI 기본 Swagger UI 제공
  - 정적 페이지(`frontend/index.html`) 서빙 및 CORS 설정 지원
- **모듈 분리**: 스키마(`models/`), 프롬프트(`prompts/`), LLM 서비스(`services/`), 라우터(`routers/`), 앱 진입점(`main.py`)의 책임을 섞지 않는다.

### 3-5. 보안 및 환경 관리
- **`.env` 절대 보호**: `.env` 파일의 내용을 읽거나, 터미널·응답에 출력하거나, Git에 커밋하지 않는다.
- **`.gitignore` 유지**: `.env`, `__pycache__/`, `*.pyc`, `.venv/`, `.DS_Store` 등이 항상 포함되도록 관리한다.
- **파괴적 작업 금지**: 사용자 승인 없이 `git push --force`, `git reset --hard`, 대량 파일 삭제, 무단 패키지 설치/배포를 수행하지 않는다.

### 3-6. 소통 및 도구 활용
- 모든 설명, 커밋/코드 리뷰 안내, 질문은 **한국어**로 간결하고 명확하게 작성한다.
- 필요 시 `.agents/mcp_config.json`에 등록된 MCP(`context7` 문서 조회, `playwright` 브라우저 테스트, `github` 저장소 연동)를 활용한다.

## plan 수립한 결과를 plans/ 폴더에 md 형식으로 저장하세요.
* 단계별 구현을 요청하면 먼저 단계별 plan markdown 형식을 @plans/ 폴더에 작성하세요
* plan을 먼저 작성하고 반드시 확인을 받으세요.