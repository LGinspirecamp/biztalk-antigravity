# STEP 3. 프론트엔드 구현 계획

> **기준 문서**: `PRD_업무말투변환기.md` (섹션 2, 4, 6, 8) & `.agents/skills/frontend-design/SKILL.md`  
> **원칙**: 완료 기준 우선(제외 기능 구현 금지), Vanilla HTML/CSS/JS, 반응형·접근성 준수

---

## 1. 구현 대상 파일

| 순서 | 파일 경로 | 역할 |
|------|-----------|------|
| 1 | `frontend/index.html` | 시맨틱 HTML5 구조 (헤더, 수신 대상 4종 선택 버튼, 원문 입력창, 변환하기 버튼, 로딩 상태, 결과 출력창, 복사하기 버튼) |
| 2 | `frontend/css/style.css` | 디자인 토큰, 반응형 레이아웃, 버튼 활성/포커스 상태, 로딩 인디케이터 스타일 |
| 3 | `frontend/js/app.js` | 수신 대상 토글, `POST /api/convert` 호출, 로딩 상태 제어, 클립보드 복사 및 에러 안내 |

---

## 2. UI/UX 디자인 계획 (`frontend-design` 기준)

- **Color Palette**:
  - 배경(Canvas): `#F8FAFC` (맑은 오프화이트 문서지 톤)
  - 표면(Surface): `#FFFFFF`
  - 기본 텍스트(Ink): `#0F172A` / 보조 텍스트: `#475569`
  - 포인트(Primary Accent): `#1D4ED8` (신뢰감 있는 코발트 블루, 선택된 수신 대상 및 주요 액션 강조)
  - 경계선(Border): `#CBD5E1`
- **Typography**:
  - 시스템 한국어 산세리프 스택(`"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`), 본문 `16px`, 줄간격 `1.6`, 80자 이하 읽기 폭(`max-width: 720px`) 유지
- **Layout & Principles**:
  - 단일 컬럼 중앙 정렬 작업 공간(수신 대상 선택 → 원문 입력 → [변환하기] → 변환 결과 → [복사하기])
  - 장식용 카드 남발이나 불필요한 배지/아이콘을 배제하고, 키보드 포커스(`:focus-visible`)와 모바일 반응형(`<= 640px`)을 기본 지원

---

## 3. 기능 구현 상세 (PRD 완료 체크리스트 기준)

1. **수신 대상 선택 (`boss`, `colleague`, `client`, `team`)**
   - 4개 버튼(`상사 / 임원`, `타팀 동료`, `고객 / 외부`, `팀 내 동료`) 중 한 번에 하나만 `active` 상태가 되도록 토글 (`aria-pressed` 동기화)
2. **원문 입력 및 변환 호출**
   - 입력값 또는 수신 대상 미선택 시 명확한 안내 메시지 표시
   - `fetch("http://localhost:8000/api/convert", { method: "POST", ... })` 호출
   - 호출 중 버튼 비활성화 및 로딩 표시(`변환 중...`)
3. **결과 출력 및 복사**
   - 응답의 `converted_text`를 결과 영역에 표시
   - [복사하기] 버튼 클릭 시 `navigator.clipboard.writeText()`로 복사 후 일시적 완료 피드백(`복사됨`) 제공

---

## 4. 제외 범위 (PRD 준수)

- 로그인 / 회원 기능
- 변환 이력 DB/스토리지 저장
- 과도한 애니메이션·복잡한 에러 재시도 로직

---

## 5. 검증 기준 (Goal-Driven Verification)

1. `http://localhost:8000/` 접속 시 `frontend/index.html`, `css/style.css`, `js/app.js` 정상 로드 (200 OK)
2. 수신 대상 4종 버튼 클릭 시 단일 선택(`active`) 전환 확인
3. 텍스트 입력 + [변환하기] 클릭 시 로딩 표시 후 `POST /api/convert` 실제 변환 결과 출력 확인
4. [복사하기] 버튼 클릭 시 정상 동작 및 피드백 확인
5. 완료 후 `PRD_업무말투변환기.md` 및 `AGENTS.md` 최신화
