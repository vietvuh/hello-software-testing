---
inclusion: always
---

# Design

## Architecture

```text
 Browser (React SPA, tokens in memory)
   |  GET /config.json, static files            +-----------------+
   |-------------------------------------------> | frontend :3000  |  nginx serving the build
   |                                             +-----------------+
   |  /backend/v0/*  (Bearer JWT on private APIs)
   |-------------------------------------------> +-----------------+       +-----------------+
   |                                             | backend :8000   | ----> | GitHub OAuth +  |
   |  redirect: Login with GitHub                | Go + Echo       |       | REST API (/user)|
   '-------------------------------------------> +-----------------+       +-----------------+
                       github.com/login/oauth/authorize
```

Two containers, started together by Docker Compose. The browser calls the backend directly
(CORS enabled for the frontend origin).

## Backend (Go + Echo)

- All routes in one group: `/backend/v0`.
  - `GET /hello` → `{"message": "Welcome to " + APP_NAME}`
  - `GET /health` → `{"status": "UP"}`
  - `GET /greeting` → behind JWT middleware → `{"message": "Hello " + name}`
  - Auth helper endpoints, see "Authentication" below.
- **JWT middleware** returns the exact 401 bodies from `product.md`:
  missing or empty bearer → `ERR_TOKEN_REQUIRED`; anything else that fails verification
  (signature, expiry, issuer, malformed, non-Bearer scheme) → `ERR_ILLEGAL_TOKEN`.
- **404 handling**: a custom `HTTPErrorHandler` maps Echo's 404 **and 405** under
  `/backend/*` to `404 {"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`.
  Echo answers 405 for a known path with the wrong method by default, so this mapping is
  required by the spec.
- One shared error type `{ "error-code", "error-message" }` for all error responses.
- Handlers small and pure enough for table-driven unit tests with `httptest`.

## Authentication (GitHub, Authorization Code flow)

GitHub OAuth access tokens are opaque strings, not JWTs, GitHub's token endpoint needs the
client secret, and it does not allow browser (CORS) calls. So the SPA cannot finish the
flow alone, and there is no GitHub JWT to read the user's name from. The design below
resolves this; it is the **proposed** option and still needs the owner's confirmation.

1. User clicks **Login with GitHub** on `/#login`. The SPA creates `state` and a PKCE
   `code_verifier`/`code_challenge`, keeps them in memory, and redirects to
   `https://github.com/login/oauth/authorize?client_id=…&redirect_uri=…&state=…&code_challenge=…&scope=read:user`.
2. GitHub redirects back to the SPA's redirect URI with `code` and `state`. The SPA checks
   `state`.
3. SPA calls `POST /backend/v0/auth/token` with `code` and `code_verifier`.
4. Backend exchanges the code at `https://github.com/login/oauth/access_token` (with the
   client secret), calls `GET https://api.github.com/user`, then **issues its own signed
   JWT** access token (short-lived, e.g. 15 min) with claims `sub` (GitHub id), `login`,
   `name`, `avatar_url`, `iss`, `exp`, plus a refresh token.
5. SPA stores both tokens in memory, returns to `/`, and calls `/greeting` with
   `Authorization: Bearer <access token>`. Profile reads the claims from the same JWT.
6. `POST /backend/v0/auth/refresh` swaps a refresh token for a new access token.
   Logout drops the tokens from memory.

`/auth/token` and `/auth/refresh` are additions to the user's API list, needed for this
option. The alternative is an OIDC broker (e.g. Dex with a GitHub connector) as a third
Compose service that issues standard OIDC ID tokens.

## Frontend (React + Material UI)

- Hash routing: `/` landing, `/#login`, `/#profile`. `/#profile` redirects to `/#login`
  when there is no token.
- On start, `fetch('/config.json')` before rendering routes; values go into a React context.
- Auth state (tokens, decoded claims) lives in a React context in memory only.
- Top banner (MUI `AppBar`): visitor sees **Login**; signed-in user sees **Profile** and
  **Logout**.
- API calls go through one small client that adds the bearer header and, on 401, tries one
  refresh before logging out.
- Use accessible names on buttons and headings so Playwright can use role locators.

### `config.json`

```json
{
  "url": "http://localhost:8000",
  "idp": {
    "github": {
      "clientId": "<github oauth app client id>",
      "authorizeUrl": "https://github.com/login/oauth/authorize",
      "redirectUri": "http://localhost:3000/",
      "scope": "read:user"
    }
  }
}
```

`url` is the **backend** base URL. Public values only, never the client secret.

## Containers

- `backend/Dockerfile`: multi-stage, `golang` build stage, distroless or `alpine` runtime,
  non-root, exposes 8000.
- `frontend/Dockerfile`: multi-stage, Node build stage, `nginx` runtime serving the build
  and `/config.json`, exposes 3000.
- `docker-compose.yml`: `frontend` (3000) and `backend` (8000), env from `.env`, config
  mounted over `/config.json`.

## Testing strategy

Follows the test pyramid from the talk.

| Layer | Tool | Location | Examples |
| --- | --- | --- | --- |
| Unit | `go test`, frontend test runner | next to code | Handlers, JWT middleware cases, error handler, components |
| Functional API | Playwright `request` | `test/playwright/` `@api` | Every row of the API contract tables, incl. 401 and 404 cases |
| E2E | Playwright browser | `test/playwright/` `@e2e` | Visitor sees welcome; login → greeting → profile → logout |
| Performance | k6 | `test/grafana-k6/` | Load on `/hello` and `/greeting` with p95 and error-rate thresholds |

- Real GitHub login cannot run unattended in CI. E2E tests that need a signed-in user use a
  test-only path (e.g. a backend-signed test JWT injected into the app, or a mocked GitHub
  in Compose). Pick one in the FT-8 spec.
- Test design techniques to show: equivalence partitioning on tokens (valid, invalid,
  missing), boundary on expiry, state transition for the session (visitor → signed in →
  logged out), decision table for `/backend/*` path × method → status.

## Open decisions

1. Auth option: backend token exchange with backend-issued JWT (proposed) or OIDC broker.
2. Spelling in spec: `heath` read as `health`; `Wellcome` read as `Welcome`.
3. Login URL: `/#login` (hash routing, matching `/#profile`) rather than `/login`.
