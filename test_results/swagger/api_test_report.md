# Swagger UI API 자동 테스트 결과 보고서

- **테스트 일시**: 2026-12-28 16:17 (KST)
- **테스트 대상 URL**: `http://localhost:8000/docs`
- **테스트 도구**: Playwright MCP (`chromium-headless-shell` v1200)
- **백엔드 서버**: FastAPI + Uvicorn (`--reload`, port `8000`) + Upstage `solar-pro4`

---

## 1. 테스트 결과 요약

| 번호 | 엔드포인트 | 메서드 | 상태 코드 | 결과 | 비고 |
|------|-----------|--------|-----------|------|------|
| 1 | `/docs` | `GET` | `200 OK` | ✅ 통과 | Swagger UI 정상 렌더링 |
| 2 | `/health` | `GET` | `200 OK` | ✅ 통과 | `{"status": "ok"}` 반환 |
| 3 | `/api/convert` | `POST` | `200 OK` | ✅ 통과 | `solar-pro4` 실제 변환 및 CORS 헤더 확인 |

---

## 2. 초기 화면 확인 (`GET /docs`)

- OpenAPI 3.1 명세(`업무 말투 변환기 API 0.1.0`) 및 엔드포인트 목록(`POST /api/convert`, `GET /health`, `GET /`) 정상 표시

![Swagger UI 메인 화면](./01_swagger_home-2026-12-28T07-13-20-404Z.png)

---

## 3. `GET /health` 테스트 결과

- **Request URL**: `http://localhost:8000/health`
- **Status Code**: `200 OK`
- **Response Body**:
  ```json
  {
    "status": "ok"
  }
  ```

![GET /health 테스트 결과](./02_health_test-2026-12-28T07-16-46-946Z.png)

---

## 4. `POST /api/convert` 테스트 결과

- **Request URL**: `http://localhost:8000/api/convert`
- **Request Body**:
  ```json
  {
    "text": "내일까지 보고서 제출 어려울 것 같음",
    "target_audience": "boss"
  }
  ```
- **Status Code**: `200 OK`
- **Response Headers**: `access-control-allow-origin: *`, `content-type: application/json`, `server: uvicorn`
- **Response Body**:
  ```json
  {
    "converted_text": "내일 보고서 제출이 어려울 것으로 예상됩니다. 죄송합니다.",
    "target_audience": "boss",
    "original_text": "내일까지 보고서 제출 어려울 것 같음"
  }
  ```

![POST /api/convert 테스트 결과](./03_convert_test-2026-12-28T07-17-26-212Z.png)
