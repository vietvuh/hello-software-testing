# TC-HEALTH-02 GET /backend/v0/health through the router

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-5](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md), scenario "Full-router tests" |
| Requirement | REQ-APP-08 |
| Type | Positive |
| Priority | High |
| Level | Unit, full router |
| Automated test | `TestHealthEndpoint` in `backend/internal/server/server_test.go` |

- **Preconditions:** router built with `server.New` (`newTestServer`); no network.
- **Test data:** `GET /backend/v0/health` without `Authorization`; the same with an `Authorization` header.
- **Steps:** send the request through `e.ServeHTTP` with a recorder.
- **Expected result:** status 200; JSON `Content-Type`; body `{"status":"UP"}`; non-empty `X-Request-Id` header.
