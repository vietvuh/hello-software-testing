# Requirements Document

## Introduction

TK-5 adds the first real handler to the backend skeleton: the health check
`GET /backend/v0/health`, which returns `200 {"status": "UP"}`. It is the sample handler for
FT-1 (REQ-APP-08, DEC-10). It sets the pattern every later handler follows: handler in
`internal/handler/`, table-driven test next to it, assertions on status, headers and exact JSON
body. Docker and Compose health checks (FT-6) depend on this endpoint.

Scope is `backend/` only: a handler in `internal/handler`, its registration in
`internal/server/routes.go`, a unit test next to the handler, and full-router tests in
`internal/server/server_test.go`. TK-3 (server scaffold) and TK-4 (error model and not-found
handling) are already in place.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md`,
`.kiro/steering/product.md`, `backend/design/design.md`, `backend/api/openapi.yaml`.

## Glossary

- **Backend**: The Go + Echo service in `backend/`.
- **Health_Handler**: The Echo handler function in `internal/handler/health.go` that serves the health check.
- **Health_Endpoint**: The route `GET /backend/v0/health`.
- **Health_Body**: The JSON object `{"status": "UP"}`.
- **Router**: The Echo instance returned by `server.New`, including middleware, the Error_Handler and all registered routes.
- **Error_Handler**: The custom Echo `HTTPErrorHandler` from TK-4 that maps 404 and 405 under `/backend/*` to the `ERR_NOT_FOUND` Error_Body.
- **Error_Body**: The JSON object `{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}` for an unmatched request under `/backend/*`.
- **Coverage_Report**: The file `backend/coverage.out` written by `make test`.

## Requirements

### Requirement 1: Health check response

**User Story:** As a platform operator, I want a health endpoint that reports the service is up, so that Docker and Compose health checks can probe the Backend.

#### Acceptance Criteria

1. WHEN a client sends `GET /backend/v0/health`, THE Health_Handler SHALL respond with status 200.
2. WHEN a client sends `GET /backend/v0/health`, THE Health_Handler SHALL respond with the body `{"status":"UP"}`, with `status` as the only field.
3. WHEN a client sends `GET /backend/v0/health`, THE Health_Handler SHALL set the `Content-Type` header to a value that starts with `application/json`.
4. WHEN a client sends `GET /backend/v0/health` without an `Authorization` header, THE Health_Handler SHALL respond with status 200.
5. WHEN a client sends `GET /backend/v0/health` with an `Authorization` header holding any value, THE Health_Handler SHALL respond with status 200 and the Health_Body.

### Requirement 2: Route registration

**User Story:** As a backend developer, I want the health route registered in the one routes file, so that all endpoints are visible in one place.

#### Acceptance Criteria

1. THE `registerRoutes` function SHALL register the Health_Handler for method GET on the path `/backend/v0/health` inside the `/backend/v0` group.
2. THE `registerRoutes` function SHALL register the Health_Endpoint without any authentication middleware.
3. THE `internal/handler` package SHALL replace the TK-3 placeholder `doc.go` with `health.go`, keeping the package comment.

### Requirement 3: Other methods and paths still return not-found

**User Story:** As an API client, I want unsupported methods on the health path to follow the shared not-found contract, so that the registered route does not weaken REQ-APP-09.

#### Acceptance Criteria

1. WHEN a client sends `POST`, `PUT`, `PATCH` or `DELETE` to `/backend/v0/health`, THE Router SHALL respond with status 404 and the Error_Body.
2. WHEN a client sends `GET /backend/v1/health`, THE Router SHALL respond with status 404 and the Error_Body.
3. WHEN a client sends `GET /backend/v0/health/` or `GET /backend/v0/healthz`, THE Router SHALL respond with status 404 and the Error_Body.

### Requirement 4: Handler unit test

**User Story:** As a student reading the code, I want one small table-driven handler test, so that I can copy the pattern for every later handler.

#### Acceptance Criteria

1. THE Backend SHALL contain a table-driven unit test in `internal/handler/health_test.go` that calls the Health_Handler through an Echo context built with `httptest`.
2. THE unit test SHALL assert the status code, the `Content-Type` header and the exact response body for every table row.
3. THE unit test SHALL include rows for a request without `Authorization` and a request with an `Authorization` header.
4. THE unit test SHALL carry the test case ID `TC-HEALTH-01` in its test title.

### Requirement 5: Full-router tests

**User Story:** As a tester, I want health tests that go through the whole router, so that routing, middleware and the Error_Handler are verified together with the handler.

#### Acceptance Criteria

1. THE Backend SHALL contain full-router tests in `internal/server/server_test.go` that send requests through `e.ServeHTTP` on the Router returned by `server.New`.
2. THE full-router tests SHALL assert that `GET /backend/v0/health` returns status 200, a JSON `Content-Type` and the exact body `{"status":"UP"}`.
3. THE full-router tests SHALL assert the not-found cases of Requirement 3, each with status 404, the exact Error_Body and a JSON `Content-Type`.
4. THE full-router tests SHALL assert that the Router adds an `X-Request-Id` header to the health response.
5. THE full-router tests SHALL carry test case IDs in their titles: `TC-HEALTH-02` for the successful health request and `TC-HEALTH-03` for the not-found cases.

### Requirement 6: Test run and coverage

**User Story:** As a maintainer, I want the whole backend test suite to pass with the race detector and produce coverage, so that the pull request gate stays green.

#### Acceptance Criteria

1. WHEN `go test -race ./...` runs in `backend/`, THE Backend SHALL pass the health tests together with all existing tests, including the TK-4 not-found tests.
2. WHEN `make test` runs in `backend/`, THE Backend SHALL write the Coverage_Report.
3. THE Coverage_Report SHALL show 100% statement coverage for `internal/handler/health.go`.
4. WHEN `make lint` runs in `backend/`, THE Backend SHALL report no golangci-lint findings.

### Requirement 7: Traceability and documentation

**User Story:** As a lecturer, I want the chain from requirement to automated test visible, so that students can trace TK-5 to its tests.

#### Acceptance Criteria

1. THE TK-5 task document SHALL list the automated test names that implement each acceptance scenario, each carrying its TC-HEALTH ID.
2. THE `docs/test/` folder SHALL hold test cases `TC-HEALTH-01`, `TC-HEALTH-02` and `TC-HEALTH-03`, each with story link, preconditions, test data, steps, expected result, type and priority.
3. THE backend design documents SHALL describe the Health_Handler, its file location and its test pattern.
4. THE `backend/api/openapi.yaml` SHALL keep its existing `/health` definition unchanged, because the Health_Body and status already match it.
