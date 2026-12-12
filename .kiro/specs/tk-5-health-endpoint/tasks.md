# Implementation Plan: TK-5 Health endpoint as the sample handler

## Overview

Add `handler.Health`, register it in `registerRoutes`, then cover the story's scenarios with a table-driven handler test and full-router tests. All code work stays inside `backend/`; the story document and new test case document under `docs/` are the allowed exceptions. Language: Go, Echo v5.4.7, testify. The design has no Correctness Properties section, so there are no property test tasks.

## Tasks

- [x] 1. Implement and register the health handler
  - [x] 1.1 Create `backend/internal/handler/health.go` and delete `doc.go`
    - Add `Health(c *echo.Context) error` returning `c.JSON(http.StatusOK, healthResponse{Status: statusUp})`
    - Define `healthResponse{Status string json:"status"}` and `const statusUp = "UP"`
    - Move the package comment to `health.go`, saying health is the pattern for later handlers
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 2.3_

  - [x] 1.2 Register the route in `backend/internal/server/routes.go`
    - Replace `_ = e.Group(...)` with `v0 := e.Group("/backend/v0")` and `v0.GET("/health", handler.Health)`, no middleware
    - Replace the "group is empty" comment
    - _Requirements: 2.1, 2.2_

  - [x] 1.3 Write the table-driven handler test in `backend/internal/handler/health_test.go`
    - Test `TestHealth` titled `TC-HEALTH-01 health handler returns 200 UP`
    - Rows: no `Authorization`, and `Authorization: Bearer anything`
    - Build the context with `httptest.NewRequest`, `httptest.NewRecorder` and `echo.NewContext`; assert `NoError`, status 200, `Content-Type` prefix `application/json`, `assert.JSONEq`, and the exact bytes `{"status":"UP"}` plus newline
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 4.1, 4.2, 4.3, 4.4_

- [x] 2. Add full-router tests
  - [x] 2.1 Add health tests to `backend/internal/server/server_test.go`
    - `TestHealthEndpoint` titled `TC-HEALTH-02 GET /backend/v0/health through the router`: 200, JSON content type, exact body, non-empty `X-Request-Id`, with and without `Authorization`
    - `TestHealthNotFoundCases` titled `TC-HEALTH-03 other methods and paths on health return 404`: POST, PUT, PATCH, DELETE on `/backend/v0/health`, GET `/backend/v1/health`, GET `/backend/v0/health/`, GET `/backend/v0/healthz`; assert 404, JSON content type, no `Allow` header, exact `ERR_NOT_FOUND` body
    - Use `newTestServer(t)` and `e.ServeHTTP`; confirm the existing TK-3 and TK-4 tests still pass
    - _Requirements: 3.1, 3.2, 3.3, 5.1, 5.2, 5.3, 5.4, 5.5, 6.1_

- [x] 3. Checkpoint - Ensure all tests pass
  - Run `go test -race ./...` and `make lint` in `backend/`; ensure all tests pass, ask the user if questions arise.

- [x] 4. Check coverage
  - [x] 4.1 Produce the coverage report and verify the handler is fully covered
    - Run `make test` in `backend/` to write `coverage.out`, then `go tool cover -func=coverage.out` and confirm `internal/handler/health.go` shows 100%
    - Add a table row or test only if a statement is uncovered
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 5. Update documentation and traceability
  - [x] 5.1 Update design docs, story document and test cases
    - In `backend/design/design.md`, note that `handler/health.go` exists and describe the handler test pattern (plain function, `echo.NewContext`, table-driven)
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md`, list the automated test names per scenario (TC-HEALTH-01 to 03)
    - Create `docs/test/TC-HEALTH-health-endpoint.md` with TC-HEALTH-01, 02 and 03: link to TK-5 and its acceptance scenarios, preconditions, test data, steps, expected result, type (positive or negative) and priority
    - Do not edit `backend/api/openapi.yaml` or `api/README.md`
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [x] 6. Final checkpoint - Ensure all tests pass
  - Run `make ci` in `backend/` (the `api-check` step needs Node); ensure the `cmd/apidocs` contract test still passes and all tests pass, ask the user if questions arise.

## Notes

- No tasks are marked optional: the tests are the deliverable of this story.
- Each task references specific requirements for traceability.
- Task 1.3 and 2.1 write to different files, so they can run in the same wave once 1.1 and 1.2 are done.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["2.1"] },
    { "id": 3, "tasks": ["3"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["5.1"] },
    { "id": 6, "tasks": ["6"] }
  ]
}
```
