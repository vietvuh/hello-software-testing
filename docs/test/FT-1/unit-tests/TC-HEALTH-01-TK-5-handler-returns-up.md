# TC-HEALTH-01 Health handler returns 200 UP

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-5](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md), scenario "Health check" |
| Requirement | REQ-APP-08 |
| Type | Positive |
| Priority | High |
| Level | Unit |
| Automated test | `TestHealth` in `backend/internal/handler/health_test.go` |

- **Preconditions:** none. The handler is called directly, no server running.
- **Test data:** `GET /backend/v0/health` without `Authorization`; the same with `Authorization: Bearer anything`.
- **Steps:**
  1. Build a request with `httptest.NewRequest` and a recorder with `httptest.NewRecorder`.
  2. Create the context with `echo.NewContext(req, rec, echo.New())` (three arguments in Echo v5.4.7).
  3. Call `Health(c)`.
- **Expected result:** no error; status 200; `Content-Type` starts with `application/json`; body is exactly `{"status":"UP"}` plus a newline.
