---
inclusion: always
---

# Design

## Architecture

```text
 Browser (React SPA, tokens in memory)
   |  GET /config.json, static files            +-----------------+
   |-------------------------------------------> | frontend :5173  |  nginx serving the build
   |                                             +-----------------+
   |  /backend/v0/*  (Bearer Auth0 access token on private APIs)
   |-------------------------------------------> +-----------------+
   |                                             | backend :8000   | -- GET JWKS (cached) --+
   |                                             | Go + Echo       |                        |
   |                                             +-----------------+                        v
   |  redirect to Universal Login, code + PKCE exchange (/authorize, /oauth/token)  +-----------------+
   '----------------------------------------------------------------------------->  | Auth0 tenant    |
                                                                                    +-----------------+
```

Two containers, started together by Docker Compose. The browser calls the backend directly
(CORS enabled for the frontend origin).

## Backend (Go + Echo)

Full backend design: [backend/design/design.md](../../backend/design/design.md). Summary:


- All routes in one group: `/backend/v0`.
  - `GET /hello` → `{"message": "Welcome to " + APP_NAME}`
  - `GET /health` → `{"status": "UP"}`
  - `GET /greeting` → behind JWT middleware → `{"message": "Hello " + name}`
- **JWT middleware** returns the exact 401 bodies from `product.md`:
  missing or empty bearer → `ERR_TOKEN_REQUIRED`; anything else that fails verification
  (RS256 signature against the Auth0 JWKS, `exp`, `iss` = `https://<AUTH0_DOMAIN>/`, `aud`
  contains `AUTH0_AUDIENCE`, malformed, non-Bearer scheme) → `ERR_ILLEGAL_TOKEN`.
  JWKS keys are cached and refreshed on unknown `kid`.
- **404 handling**: a custom `HTTPErrorHandler` maps Echo's 404 **and 405** under
  `/backend/*` to `404 {"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`.
  Echo answers 405 for a known path with the wrong method by default, so this mapping is
  required by the spec. `OPTIONS` on a known path is the exception and returns `204`.
- One shared error type `{ "error-code", "error-message" }` for all error responses.
- Handlers small and pure enough for table-driven unit tests with `httptest`.

## Authentication (Auth0, OIDC Authorization Code + PKCE)

**Decided (2026-12-06): Auth0 is the IdP and holds the user pool.** Auth0 authenticates
users and issues the tokens. The SPA talks to Auth0 directly; the backend only verifies the
Auth0 JWT access token and has no login or token endpoints.

Setup and protocol reference: [docs/references/Auth0-Getting-Started.md](../../docs/references/Auth0-Getting-Started.md).
Note: its Go example is a server-side web app on port 8080 with a client secret; this
project's frontend is a SPA (public client, no secret, port 5173). Its API example
(§6.3) matches how the backend verifies tokens.

Auth0 setup (one tenant, documented in `docs/design/`):

- A **Single Page Application** (public client, no secret). Allowed callback, logout and
  web origin: `http://localhost:5173`. Refresh token rotation enabled.
- An **API** whose identifier is `AUTH0_AUDIENCE`. Requesting this audience makes Auth0
  return a JWT access token (without it the access token is opaque).
- A **post-login Action** that adds the user's name to the access token as a namespaced
  custom claim, e.g. `https://hello-software-testing/name`, because Auth0 access tokens
  don't carry `name` by default. The backend reads that claim, falling back to `sub`.

Flow:

1. User clicks **Login** on `/#/login`. The SPA (`@auth0/auth0-react`, `loginWithRedirect`)
   creates `state`, `nonce` and a PKCE verifier and redirects to Auth0 Universal Login with
   `audience`, `scope=openid profile email offline_access`.
2. Auth0 redirects back to `http://localhost:5173/` with `code` and `state`. The SDK checks
   `state` and exchanges the code plus verifier at Auth0's `/oauth/token`.
3. The SDK holds the ID token, access token and refresh token **in memory**
   (`cacheLocation: "memory"`, `useRefreshTokens: true`). The SPA shows `/`.
4. The landing page calls `GET /backend/v0/greeting` with
   `Authorization: Bearer <access token>` from `getAccessTokenSilently()`.
5. The Profile page shows claims from the ID token (`name`, `email`, `picture`, `sub`).
6. Token renewal uses the refresh token through the SDK. **Logout** calls `logout()`, which
   clears memory and ends the Auth0 session, then returns to `/`.

Because tokens live only in memory, a page reload or new tab loses them. **Silent login**
(FT-13): if the SDK's hint cookie `auth0.<clientId>.is.authenticated` (no token inside) is
present, the app runs the code flow with `prompt=none` and gets new tokens from the Auth0
session without a click; `login_required` means stay signed out. Browsers blocking
third-party cookies break the default iframe check; mitigate with an Auth0 custom domain
or a top-level `prompt=none` redirect, never by moving refresh tokens to `localStorage`.

## Frontend (React + Material UI)

Full frontend design: [frontend/design/design.md](../../frontend/design/design.md). Summary:


- Hash routing: `/` landing, `/#/login`, `/#/profile`. `/#/profile` redirects to `/#/login`
  when there is no token.
- On start, `fetch('/config.json')` before rendering routes; values go into a React context.
- Auth state comes from `Auth0Provider` (configured from `config.json`), memory cache only.
- Top banner (MUI `AppBar`): visitor sees **Login**; signed-in user sees **Profile** and
  **Logout**.
- API calls go through one small client that gets the access token with
  `getAccessTokenSilently()` and adds the bearer header; a 401 logs the user out.
- Use accessible names on buttons and headings so Playwright can use role locators.

### `config.json`

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "<tenant>.auth0.com",
      "clientId": "<auth0 spa client id>",
      "audience": "<auth0 api identifier>",
      "redirectUri": "http://localhost:5173/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

`backendUrl` is the backend base URL (DEC-16). Public values only: the SPA is a public client and has
no secret.

## Containers

- `backend/Dockerfile`: multi-stage, `golang` build stage, distroless or `alpine` runtime,
  non-root, exposes 8000.
- `frontend/Dockerfile`: multi-stage, Node build stage, `nginx` runtime serving the build
  and `/config.json`, exposes 5173.
- `docker-compose.yml`: `frontend` (5173) and `backend` (8000), env from `.env`, config
  mounted over `/config.json`.

## Testing strategy

Follows the test pyramid from the talk.

| Layer | Tool | Location | Examples |
| --- | --- | --- | --- |
| Unit | `go test`, frontend test runner | next to code | Handlers, JWT middleware cases, error handler, components |
| Functional API | Playwright `request` | `playwright/tests/api/` `@api` | Every row of the API contract tables, incl. 401 and 404 cases |
| E2E | Playwright browser | `playwright/tests/e2e/` `@e2e` | Visitor sees welcome; login → greeting → profile → logout |
| Performance | k6 | `test/grafana-k6/` | Load on `/hello` and `/greeting` with p95 and error-rate thresholds |

- Playwright project layout, authentication and how to add a test:
  [playwright/design/design.md](../../playwright/design/design.md).
- Signed-in tests use a dedicated Auth0 test tenant and test user, credentials in GitHub
  Actions secrets. One Playwright `setup` project logs in through Universal Login: E2E tests
  reuse the session (`storageState` holds cookies only; app tokens stay in memory) and API
  tests reuse the access token captured from that login (DEC-25, proposed). k6 gets tokens
  from Auth0 directly (TK-29).
- Negative token cases (expired, wrong audience, wrong issuer, bad signature) are best
  covered in backend unit tests with locally generated keys and a stub JWKS.
- Test design techniques to show: equivalence partitioning on tokens (valid, invalid,
  missing), boundary on expiry, state transition for the session (visitor → signed in →
  logged out), decision table for `/backend/*` path × method → status.

## Open decisions

1. IdP: decided, Auth0 with its user pool issues tokens; the backend only verifies the JWT.
2. Spelling in spec: `heath` read as `health`; "Welcome" is decided (DEC-11).
3. Login URL: `/#/login` (hash routing, matching `/#/profile`) rather than `/login`.
4. How CI tests obtain Auth0 tokens for a signed-in user: proposed in DEC-25 (OQ-07).
