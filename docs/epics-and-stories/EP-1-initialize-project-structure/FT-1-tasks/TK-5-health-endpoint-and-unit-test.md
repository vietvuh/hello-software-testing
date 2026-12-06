# TK-5 Health endpoint as the sample handler, with unit tests

| Field | Value |
| --- | --- |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-08 |
| Depends on | TK-3, TK-4 |
| Estimate | S |

## Description

FT-1 needs one sample handler with a table-driven unit test. Use the real health check,
`GET /backend/v0/health` → `200 {"status": "UP"}`, so the sample is useful (Docker and
Compose health checks need it, FT-6). This sets the pattern every later handler follows:
handler in `internal/handler/`, test next to it, assertions on status, headers and exact
JSON body.

Note: this pulls REQ-APP-08 into FT-1 (previously "spec only"); see OQ-15.

## Acceptance criteria

```gherkin
Scenario: Health check
  When a client sends GET /backend/v0/health
  Then the response is 200
  And the body is {"status": "UP"}
  And the Content-Type is application/json

Scenario: Unit tests
  When I run "go test ./..." in backend/
  Then the health handler tests and the not-found tests (TK-4) pass
  And a coverage report is produced
```
