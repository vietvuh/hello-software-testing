# FT-5 Backend Welcome API

| Field | Value |
| --- | --- |
| Issue | [#13](https://github.com/vietvuh/hello-software-testing/issues/13) |
| Epic | EP-2 |
| Status | Draft |
| Requirements | REQ-APP-01, 09 (unsupported methods on `/hello`), 24 (CORS) ([docs/requirements](../../requirements/README.md)) |
| Area | backend |

## Description

Implement the public `GET /backend/v0/hello` endpoint, returning a welcome message that
includes the application name from the environment.

## Scope

1. `GET /backend/v0/hello` → `200 OK`, `{"message": "Welcome to <APP_NAME>"}`.
2. `APP_NAME` read from the environment at start-up (default to be agreed).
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

## Candidate stories

- Implement `/hello` with `APP_NAME` and unit tests.
- Enable CORS for the frontend origin.

## Test focus

- Unit: table-driven handler test (name set, name empty).
- API (Playwright `@api`): status, body, content type; wrong methods (decision table).
- Performance (k6): smoke and load profiles on `/hello`.

## Dependencies

- FT-1 (backend layout, OpenAPI spec, CI).

## Open questions

- Default when `APP_NAME` is not set: fail at start-up, or use a default name?
