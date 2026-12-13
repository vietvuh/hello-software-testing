# FT-5 Backend Welcome API

| Field | Value |
| --- | --- |
| Issue | [#13](https://github.com/vietvuh/hello-software-testing/issues/13) |
| Epic | EP-2 |
| Status | Done |
| Requirements | REQ-APP-01, 09 (unsupported methods on `/hello`), 24 (CORS) ([docs/requirements](../../requirements/README.md)) |
| Area | backend |

## Description

Implement the public `GET /backend/v0/hello` endpoint, returning a welcome message that
includes the application name from the environment.

## Scope

1. `GET /backend/v0/hello` → `200 OK`, `{"message": "Welcome to <APP_NAME>"}`.
2. `APP_NAME` read from the environment at start-up; `Hello Software Testing` when it is not set
   or blank (DEC-27).
3. CORS allows the frontend origin so the browser can call it.
4. Behaviour matches the OpenAPI spec from FT-1.

Out of scope: `/greeting`, `/health`, and general not-found handling for other paths
(later epic). Unsupported methods on `/hello` itself must already return the 404 body.

## Feature acceptance criteria

```gherkin
Scenario: Welcome message uses the configured name
  Given the backend runs with APP_NAME="Hello Testing"
  When a client sends GET /backend/v0/hello
  Then the response status is 200
  And the body is {"message": "Welcome to Hello Testing"}
  And the Content-Type is application/json

Scenario: Unsupported method
  When a client sends POST /backend/v0/hello
  Then the response status is 404
  And the body is {"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}

Scenario: Browser call from the frontend origin
  Given a request with Origin http://localhost:5173
  When it calls GET /backend/v0/hello
  Then the response allows that origin (CORS)
```

## Tasks

A purely technical feature, so it breaks down directly into tasks.

| Task | Title | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-52](FT-5-tasks/TK-52-welcome-api.md) | Welcome API: GET /backend/v0/hello | TK-4, TK-5, TK-31 | S | Done | [#82](https://github.com/vietvuh/hello-software-testing/issues/82) |
| [TK-53](FT-5-tasks/TK-53-api-tests-welcome.md) | Functional tests for the Welcome API | TK-52, TK-40 | M | Done | [#83](https://github.com/vietvuh/hello-software-testing/issues/83) |

## Test focus

- Unit: table-driven handler and config tests (name set, missing, blank), part of TK-52.
- API (Playwright `@api`): [test design](../../test/FT-5/test-design.md) and its
  [test cases](../../test/FT-5/test-cases/) (TK-53).
- Performance (k6): smoke and load profiles on `/hello`, planned separately.

## Dependencies

- FT-1 (backend layout, OpenAPI spec, CI).

## Open questions

- None for the feature. The default name is decided (DEC-27, was OQ-06). Questions that no
  source answers are listed in the [test design](../../test/FT-5/test-design.md#open-questions).
