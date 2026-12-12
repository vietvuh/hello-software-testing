# Implementation Plan: TK-56 Backend OIDC integration with Auth0

## Overview

Add `internal/auth` (middleware, validator, key cache), require the two Auth0 settings and put
`GET /backend/v0/greeting` behind the middleware. The code is in [design.md](design.md). Work
stays in `backend/`, except task 1 (`playwright/`) and the `docs/` updates. Language: Go, Echo
v5.4.7, `lestrrat-go/jwx/v3`, testify.

## Tasks

- [x] 1. Prepare the Playwright second backend (first step of TK-57, its own pull request)
  - [x] 1.1 Give it placeholder Auth0 settings in `playwright/src/fixtures/second-backend.fixture.ts`
    - Add `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` to `SETTINGS`, so the shell's values are not inherited
    - Set `AUTH0_DOMAIN=tenant.invalid` and `AUTH0_AUDIENCE=https://api.invalid` before the test's own settings
    - Run `npm run check` and `npm run test:api:public`; merge before task 3 (not merged yet)
    - _Requirements: 6.1_

- [x] 2. The `auth` package (nothing uses it yet)
  - [x] 2.1 Add `jwx/v3` v3.5.1, create `internal/auth/user.go` and delete `doc.go`
    - _Requirements: 4.1, 4.2_
  - [x] 2.2 Create `internal/auth/middleware.go` and `middleware_test.go`
    - Table with a stub `Validator`: no header, empty header, `Bearer`, `Bearer ` with spaces, `bearer x`, `Basic x`, token without scheme, token only in query or cookie
    - Assert the handler does not run on any 401
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.6, 4.1_
  - [x] 2.3 Create `internal/auth/keys.go` and `validator.go`
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 4.1, 5.1, 5.2, 5.3, 5.4, 6.3_
  - [x] 2.4 Create `internal/auth/validator_test.go`: TC-JWT-01 to 07
    - Generated RSA key and an `httptest` JWKS server that counts requests; never the real Auth0
    - Control time with `now`, `keys.fetchedAt` and `keys.triedAt`; no sleeps
    - Also: PS256, HS256, no `kid`, no `sub`, and repeated unknown `kid` cause one fetch
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6, 5.1, 5.2, 5.3, 5.4, 7.1_

- [x] 3. Protect the private API (needs task 1 merged)
  - [x] 3.1 Require the Auth0 settings in `internal/config`: TC-JWT-08
    - `checkAuth0` in `FromEnv`; existing config test rows set both values
    - _Requirements: 6.1, 6.2, 7.1_
  - [x] 3.2 Add `internal/handler/greeting.go` and `greeting_test.go`
    - 200 with a user in the context, 500 without
    - _Requirements: 4.2, 4.3_
  - [x] 3.3 Wire the route: `routes.go`, `server.go`, `cmd/backend/main.go`
    - `server.New` takes `requireJWT`; `newTestServer` in `server_test.go` passes one
    - Middleware on the `/greeting` route only, never on the group
    - _Requirements: 1.1, 1.2, 1.3_
  - [x] 3.4 Router tests in `server_test.go`, including TC-JWT-09
    - `/greeting` 401 without a token; `/hello` and `/health` 200 with a junk token
    - `POST /greeting` and `/greeting/` are 404; preflight is 204; a 401 carries `Access-Control-Allow-Origin`
    - Capture the log and assert no line holds the token or the `Authorization` header
    - _Requirements: 1.1, 1.2, 1.4, 6.3, 7.1_

- [x] 4. Checkpoint
  - Run `make ci` in `backend/`; fix lint findings (the design code has not been linted)

- [x] 5. Manual check
  - [x] 5.1 Run the backend and `curl` `/greeting` with no token and a junk token, then `/hello`
    - Stop Auth0 access (a wrong `AUTH0_DOMAIN`) and confirm start-up, `/health` and a warning
    - _Requirements: 1.2, 2.1, 5.1, 5.4_
  - [x] 5.2 With a real access token (needs TK-25): `/greeting` answers 200
    - Skip and say so if the Auth0 API does not exist yet
    - _Requirements: 3.3, 3.4_

- [x] 6. Documents and traceability
  - [x] 6.1 `backend/design/` (route registration, auth flow, library row), `backend/README.md`, `backend/.env.example`; `make api-check`
    - Ask the owner before changing `AUTH0_AUDIENCE` in the root `.env.example`
    - _Requirements: 7.2, 7.3_
  - [x] 6.2 TC-JWT case files name their tests; TK-56 and FT-9 status
    - FT-9 stays `In progress` until TK-57 is done
    - _Requirements: 7.4_

## Notes

- No task is optional.
- Pull requests: task 1 first, then tasks 2 to 6 as TK-56.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1"] },
    { "id": 1, "tasks": ["2.2", "2.3"] },
    { "id": 2, "tasks": ["2.4", "3.1", "3.2"] },
    { "id": 3, "tasks": ["3.3"] },
    { "id": 4, "tasks": ["3.4"] },
    { "id": 5, "tasks": ["4"] },
    { "id": 6, "tasks": ["5.1", "5.2"] },
    { "id": 7, "tasks": ["6.1", "6.2"] }
  ]
}
```
