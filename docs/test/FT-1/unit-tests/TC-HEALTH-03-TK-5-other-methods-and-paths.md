# TC-HEALTH-03 Other methods and paths on health return 404

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-5](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md), scenario "Full-router tests" |
| Related tasks | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md) |
| Requirement | REQ-APP-09 |
| Type | Negative |
| Priority | High |
| Level | Unit, full router |
| Automated test | `TestHealthNotFoundCases` in `backend/internal/server/server_test.go` |

- **Preconditions:** router built with `server.New` (`newTestServer`); no network.
- **Test data (method, path):** POST, PUT, PATCH, DELETE on `/backend/v0/health`; GET `/backend/v1/health`; GET `/backend/v0/health/`; GET `/backend/v0/healthz`.
- **Steps:** send each request through `e.ServeHTTP` with a recorder.
- **Expected result:** status 404; JSON `Content-Type`; no `Allow` header; body `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`.
