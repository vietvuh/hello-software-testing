# Test cases: health endpoint (TC-HEALTH)

Story: [TK-5 Health endpoint as the sample handler](../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md)
(requirement REQ-APP-08, REQ-APP-09). Automated by `go test -race ./...` in `backend/`.

## TC-HEALTH-01 Health handler returns 200 UP

| Field | Value |
| --- | --- |
| Story / AC | TK-5, scenario "Health check" |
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

## TC-HEALTH-02 GET /backend/v0/health through the router

| Field | Value |
| --- | --- |
| Story / AC | TK-5, scenario "Full-router tests" |
| Type | Positive |
| Priority | High |
| Level | Unit, full router |
| Automated test | `TestHealthEndpoint` in `backend/internal/server/server_test.go` |

- **Preconditions:** router built with `server.New` (`newTestServer`); no network.
- **Test data:** `GET /backend/v0/health` without `Authorization`; the same with an `Authorization` header.
- **Steps:** send the request through `e.ServeHTTP` with a recorder.
- **Expected result:** status 200; JSON `Content-Type`; body `{"status":"UP"}`; non-empty `X-Request-Id` header.

## TC-HEALTH-03 Other methods and paths on health return 404

| Field | Value |
| --- | --- |
| Story / AC | TK-5, scenario "Full-router tests"; TK-4 not-found contract |
| Type | Negative |
| Priority | High |
| Level | Unit, full router |
| Automated test | `TestHealthNotFoundCases` in `backend/internal/server/server_test.go` |

- **Preconditions:** router built with `server.New` (`newTestServer`); no network.
- **Test data (method, path):** POST, PUT, PATCH, DELETE on `/backend/v0/health`; GET `/backend/v1/health`; GET `/backend/v0/health/`; GET `/backend/v0/healthz`.
- **Steps:** send each request through `e.ServeHTTP` with a recorder.
- **Expected result:** status 404; JSON `Content-Type`; no `Allow` header; body `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`.
