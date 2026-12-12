# TK-31 CORS with allowed origins from the environment and .env

| Field | Value |
| --- | --- |
| Issue | [#54](https://github.com/vietvuh/hello-software-testing/issues/54) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-24 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-3, TK-4 |
| Estimate | S |

## Description

The frontend is served from a different origin, so the browser sends CORS preflights and
checks `Access-Control-Allow-Origin`. The exact responses are in
[product.md](../../../../.kiro/steering/product.md), "CORS".

TK-3 delivered the CORS middleware and the `CORS_ALLOWED_ORIGINS` variable. This task adds:

- Reading `backend/.env` at start-up; real environment variables win; a missing file is fine
  (DEC-23), using `github.com/joho/godotenv`.
- A clear configuration error for an invalid origin, including `*` (DEC-26).
- No `HEAD` in `Access-Control-Allow-Methods`: `HEAD` returns `404`.
- Updated `backend/README.md`, `backend/design/` and `.env.example`.

## Test cases

| Acceptance criterion | Test cases |
| --- | --- |
| Preflight from an allowed origin; HEAD is not advertised | [TC-CORS-01](../../../test/FT-1/test-cases/TC-CORS-01-TK-31-preflight-allowed-origin.md) |
| Preflight from another origin | [TC-CORS-02](../../../test/FT-1/test-cases/TC-CORS-02-TK-31-preflight-other-origin.md), [TC-CORS-06](../../../test/FT-1/test-cases/TC-CORS-06-TK-31-near-miss-origin.md) |
| Error responses are readable by the frontend | [TC-CORS-03](../../../test/FT-1/test-cases/TC-CORS-03-TK-31-allowed-origin-on-responses.md), [TC-CORS-04](../../../test/FT-1/test-cases/TC-CORS-04-TK-31-other-origin-on-responses.md) |
| Several origins | [TC-CORS-05](../../../test/FT-1/test-cases/TC-CORS-05-TK-31-several-origins.md) |
| `.env` value, environment wins, no `.env` | [TC-CORS-07](../../../test/FT-1/unit-tests/TC-CORS-07-TK-31-dotenv-precedence.md) |
| Invalid origin, wildcard origin | [TC-CORS-08](../../../test/FT-1/unit-tests/TC-CORS-08-TK-31-invalid-origin.md) |
| Broken `.env` | [TC-CORS-09](../../../test/FT-1/unit-tests/TC-CORS-09-TK-31-broken-dotenv.md) |

## Check on 2026-12-12

Merged to `main`. `make ci` passes, and live requests against the built backend confirmed the
allowed-origin, other-origin and error-response behaviour; the configuration scenarios are
covered by the unit tests. The functional test cases are automated separately (TK-39, TK-40).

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

Scenario: Wildcard origin
  Given CORS_ALLOWED_ORIGINS=*
  When the backend starts
  Then it exits with an error that names CORS_ALLOWED_ORIGINS

Scenario: Broken .env file
  Given backend/.env has a line that is not KEY=value
  When the backend starts
  Then it exits with an error that names .env and does not quote the file

Scenario: HEAD is not advertised
  When an allowed origin sends a preflight
  Then Access-Control-Allow-Methods does not include HEAD
```
