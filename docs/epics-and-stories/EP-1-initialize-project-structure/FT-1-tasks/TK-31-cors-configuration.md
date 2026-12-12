# TK-31 CORS with allowed origins from the environment and .env

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-24 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-3, TK-4 |
| Estimate | S |

## Description

The frontend is served from a different origin, so the browser sends CORS preflights and
checks `Access-Control-Allow-Origin`. The exact responses are in
[product.md](../../../../.kiro/steering/product.md), "CORS".

Already in place (TK-3): the CORS middleware, `CORS_ALLOWED_ORIGINS` as an environment
variable with its default, and `TestCORS` and `TestCORSPreflight`.

Still to do:

- Read `backend/.env` at start-up; real environment variables win; a missing file is fine
  (DEC-23). `github.com/joho/godotenv` does this.
- Fail with a clear configuration error for an invalid origin. Today the service panics with
  a stack trace, for example for a trailing slash or a missing scheme.
- Reject `*` if OQ-22 is confirmed.
- Stop advertising `HEAD` in `Access-Control-Allow-Methods`: `HEAD` returns `404`.
- Update `backend/README.md`, `backend/design/` and `.env.example`.

## Acceptance criteria

```gherkin
Scenario: Preflight from an allowed origin
  Given CORS_ALLOWED_ORIGINS=http://localhost:5173
  When a client sends OPTIONS /backend/v0/health with Origin http://localhost:5173
    and Access-Control-Request-Method GET
  Then the response is 204
  And Access-Control-Allow-Origin is http://localhost:5173
  And Access-Control-Allow-Headers includes Authorization

Scenario: Preflight from another origin
  Given CORS_ALLOWED_ORIGINS=http://localhost:5173
  When the preflight comes from Origin http://evil.example
  Then the response has no Access-Control-Allow-Origin header

Scenario: Error responses are readable by the frontend
  When a client sends GET /backend/v0/nope with an allowed Origin
  Then the response is 404 with that Access-Control-Allow-Origin

Scenario: Several origins
  Given CORS_ALLOWED_ORIGINS="http://a.test, http://b.test"
  Then a preflight from each of the two origins is allowed

Scenario: Value from the .env file
  Given backend/.env sets CORS_ALLOWED_ORIGINS=http://a.test
  And the environment variable is not set
  When the backend starts from backend/
  Then a preflight from http://a.test is allowed

Scenario: The environment variable wins
  Given backend/.env sets CORS_ALLOWED_ORIGINS=http://a.test
  And the environment variable is http://b.test
  Then http://b.test is allowed and http://a.test is not

Scenario: No .env file
  Given there is no backend/.env
  Then the backend starts with the environment and the defaults

Scenario: Invalid origin
  Given CORS_ALLOWED_ORIGINS=localhost:5173
  When the backend starts
  Then it exits with an error that names CORS_ALLOWED_ORIGINS, without a stack trace
```
