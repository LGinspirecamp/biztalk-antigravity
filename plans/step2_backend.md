# STEP 2. 백엔드 구현 계획

> **기준 문서**: `PRD_업무말투변환기.md` (섹션 2, 3, 5, 6, 7, 8)  
> **원칙**: 완료 기준 우선(제외 기능 구현 금지), 조사 먼저 구현 나중(`ChatUpstage` + `solar-pro4`), 단순성 우선

---

## 1. 구현 대상 파일

| 순서 | 파일 경로 | 역할 |
|------|-----------|------|
| 1 | `backend/models/__init__.py`, `backend/prompts/__init__.py`, `backend/routers/__init__.py`, `backend/services/__init__.py` | Python 패키지 인식용 빈 `__init__.py` |
| 2 | `backend/models/schemas.py` | Pydantic 요청/응답 스키마 (`ConvertRequest`, `ConvertResponse`) |
| 3 | `backend/prompts/templates.py` | 수신 대상 4종(`boss`, `colleague`, `client`, `team`) 시스템 프롬프트 |
| 4 | `backend/services/tone_converter.py` | `.env` 로드, `ChatUpstage(model="solar-pro4")` 연동 및 변환 함수 |
| 5 | `backend/routers/convert.py` | `POST /api/convert` 엔드포인트 라우터 및 예외 처리(500) |
| 6 | `backend/main.py` | FastAPI 앱, CORS 설정, `GET /health`, `/api` 라우터, 정적 페이지(`frontend/index.html`) 서빙 |

---

## 2. 세부 구현 내용

1. **스키마 (`backend/models/schemas.py`)**
   - `TargetAudience = Literal["boss", "colleague", "client", "team"]`
   - `ConvertRequest`: `text` (`min_length=1`, 빈 문자열/공백만 입력 방지 검증 포함), `target_audience` (`TargetAudience`)
   - `ConvertResponse`: `converted_text`, `target_audience`, `original_text`

2. **프롬프트 템플릿 (`backend/prompts/templates.py`)**
   - `PROMPTS` 딕셔너리에 `boss`, `colleague`, `client`, `team` 4종의 시스템 프롬프트 정의
   - 변환된 비즈니스 메시지 본문만 깔끔하게 반환하도록 지시 포함

3. **LLM 서비스 (`backend/services/tone_converter.py`)**
   - `dotenv.load_dotenv()`로 루트 `.env`의 `UPSTAGE_API_KEY` 로드
   - `langchain_upstage.ChatUpstage(model="solar-pro4")` 사용
   - `langchain_core.messages`의 `SystemMessage`, `HumanMessage`를 사용해 `invoke()` 호출 후 `response.content` 문자열 반환

4. **API 라우터 (`backend/routers/convert.py`)**
   - `APIRouter()` 생성 후 `@router.post("/convert", response_model=ConvertResponse)` 구현
   - 변환 중 예외 발생 시 `HTTPException(status_code=500, detail="LLM API 호출 중 오류가 발생했습니다.")` 반환

5. **메인 앱 (`backend/main.py`)**
   - `FastAPI(title="업무 말투 변환기 API")` 초기화 (`GET /docs` Swagger UI 기본 제공)
   - `CORSMiddleware` 적용 (`allow_origins=["*"]`, `allow_methods=["*"]`, `allow_headers=["*"]`)
   - `GET /health` → `{"status": "ok"}`
   - `app.include_router(convert.router, prefix="/api")`
   - `frontend/` 정적 파일 마운트(`/css`, `/js` 등) 및 `GET /` → `frontend/index.html` 서빙 (STEP 3 전 `index.html` 미생성 상태에서도 앱 기동이 깨지지 않도록 존재 여부 확인 후 서빙)

---

## 3. 제외 범위 (PRD 준수)

- 로그인 / 회원 기능
- 변환 이력 DB 저장
- 복잡한 에러 재시도 로직

---

## 4. 검증 기준 (Goal-Driven Verification)

1. `backend/`에서 `uvicorn main:app --port 8000` 정상 기동
2. `GET /health` → HTTP 200 및 `{"status": "ok"}` 확인
3. `GET /docs` → HTTP 200 (Swagger UI 접근) 확인
4. `POST /api/convert` 유효성 오류(빈 `text` 또는 잘못된 `target_audience`) → HTTP 422 확인
5. `POST /api/convert` 정상 요청 → HTTP 200 및 `converted_text`, `target_audience`, `original_text` 반환 확인
6. 완료 후 `PRD_업무말투변환기.md` 체크리스트 및 `AGENTS.md` 최신화
