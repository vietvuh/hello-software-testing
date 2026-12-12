# TK-5 Health endpoint as the sample handler, with unit tests

| Field | Value |
| --- | --- |
| Issue | [#26](https://github.com/vietvuh/hello-software-testing/issues/26) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-08 |
| Depends on | TK-3, TK-4 |
| Estimate | S |

## Description

FT-1 needs one sample handler with a table-driven unit test. Use the real health check,
`GET /backend/v0/health` → `200 {"status": "UP"}`, so the sample is useful (Docker and
Compose health checks need it, FT-6). This sets the pattern every later handler follows:
handler in `internal/handler/`, test next to it, assertions on status, headers and exact
JSON body.

FT-1 delivers REQ-APP-08 and REQ-APP-09 this way (DEC-10).

## Acceptance criteria

```gherkin
Scenario: Health check
  When a client sends GET /backend/v0/health
  Then the response is 200
  And the body is {"status": "UP"}
  And the Content-Type is application/json

Scenario: Full-router tests
  Given internal/server/server_test.go sends requests through e.ServeHTTP
  When I run "go test -race ./..." in backend/
  Then the health handler tests and the not-found tests (TK-4) pass
  And a coverage report is produced
```

## Automated tests

Unit test cases are in [unit-tests/](../../../test/FT-1/unit-tests/), one file per case, linked below.
Functional API test design and cases:
[docs/test/FT-1/test-design.md](../../../test/FT-1/test-design.md).

| Scenario | Test case | Automated test | File |
| --- | --- | --- | --- |
| Health check | [TC-HEALTH-01](../../../test/FT-1/unit-tests/TC-HEALTH-01-TK-5-handler-returns-up.md) | `TestHealth`: "TC-HEALTH-01 health handler returns 200 UP" | `backend/internal/handler/health_test.go` |
| Full-router tests (success) | [TC-HEALTH-02](../../../test/FT-1/unit-tests/TC-HEALTH-02-TK-5-route-returns-up.md) | `TestHealthEndpoint`: "TC-HEALTH-02 GET /backend/v0/health through the router" | `backend/internal/server/server_test.go` |
| Full-router tests (not-found cases) | [TC-HEALTH-03](../../../test/FT-1/unit-tests/TC-HEALTH-03-TK-5-other-methods-and-paths.md) | `TestHealthNotFoundCases`: "TC-HEALTH-03 other methods and paths on health return 404" | `backend/internal/server/server_test.go` |
