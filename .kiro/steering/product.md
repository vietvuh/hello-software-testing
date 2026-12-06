---
inclusion: always
---

# Product

## Why this product exists

`hello-software-testing` is a teaching example for the guest talk "Software Testing in
Industry" (RMIT, Software Engineering Fundamentals for IT). The application is small on
purpose. What matters is that students can trace one feature from Epic to Story, to
Acceptance Criteria, to test case, to an automated Playwright or k6 test running in CI.

When a choice is between "more features" and "a clearer testing story", choose the clearer
testing story.

## Users

- **Visitor**: anyone opening the app without logging in.
- **Signed-in user**: a visitor who has logged in with their GitHub account.
- **Students and lecturer** (the real audience): read the backlog, test cases and test code.

## Pages (frontend)

| Page | URL | Who | Behaviour |
| --- | --- | --- | --- |
| Landing | `http://<frontend:port>/` | everyone | Visitor: calls `GET /backend/v0/hello`, shows its `message`; top banner shows a **Login** button. Signed-in user: calls `GET /backend/v0/greeting`, shows its `message`; banner shows **Profile** and **Logout**. |
| Login | `http://<frontend:port>/#login` | visitor | Shows a **Login with GitHub** button that starts the OAuth 2.0 Authorization Code flow. On success the user lands back on `/`. |
| Profile | `http://<frontend:port>/#profile` | signed-in user | Shows the user information carried in the JWT (e.g. login, name, avatar). |

- **Logout** clears the tokens from memory and returns to the visitor view of `/`.
- Tokens (access and refresh) are kept **in memory only**. Reloading the page logs the user
  out; that is accepted for security.
- On first load the app downloads `http://<frontend:port>/config.json` and reads the
  backend URL and GitHub IdP settings from it (see `design.md`).

## Backend API

Base URL: `http://<backend:port>/backend/v0`. Default port 8000. All bodies are JSON.
Field names, status codes, error codes and messages below are exact contracts that tests
assert.

### `GET /backend/v0/hello` (public)

`200 OK`

```json
{ "message": "Welcome to <APP_NAME>" }
```

`<APP_NAME>` comes from an environment variable on the backend.

### `GET /backend/v0/greeting` (private)

Requires `Authorization: Bearer <token>`.

| Case | Status | Body |
| --- | --- | --- |
| Valid token | `200 OK` | `{ "message": "Hello <name from JWT>" }` |
| Invalid token (bad signature, expired, malformed, wrong scheme) | `401 Unauthorized` | `{ "error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal" }` |
| Missing token (no header, or empty bearer) | `401 Unauthorized` | `{ "error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing" }` |

### `GET /backend/v0/health` (public)

`200 OK` while the service is up, e.g. `{ "status": "UP" }`.

### `POST /backend/v0/auth/token` (public)

Body `{ "code": "<github code>", "code_verifier": "<pkce verifier>" }`. The backend
exchanges the code with GitHub, reads the GitHub user and returns its own tokens:

`200 OK`

```json
{ "access_token": "<JWT>", "refresh_token": "<opaque>", "token_type": "Bearer", "expires_in": 900 }
```

A code GitHub rejects returns `401 { "error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal" }`.
Exact error contract to be fixed in the FT-3 spec.

### `POST /backend/v0/auth/refresh` (public)

Body `{ "refresh_token": "<opaque>" }` → `200` with the same shape as `/auth/token`, or
`401 ERR_ILLEGAL_TOKEN`.

### Not found

Any unknown path **or unsupported HTTP method** under `/backend/*` (for example
`POST /backend/v0/hello`, `GET /backend/v0/auth/token`, `GET /backend/v0/nope`, `GET /backend/v1/hello`):

`404 Not Found`

```json
{ "error-code": "ERR_NOT_FOUND", "error-message": "Page not Found" }
```

Paths outside `/backend/*` are not covered by this rule.

## Backlog outline

Starting point for `docs/epics-and-stories/`. Final IDs and wording live there.

- **EP-1 Public welcome**
  - FT-1 Welcome API (`/hello`, `/health`, 404 handling)
  - FT-2 Landing page for visitors
- **EP-2 Sign in with GitHub**
  - FT-3 Login with GitHub (Authorization Code flow, tokens in memory)
  - FT-4 Personal greeting (`/greeting`, landing page for signed-in users)
  - FT-5 Profile page and logout
- **EP-3 Delivery and quality**
  - FT-6 Containers and local run (Dockerfiles, Docker Compose)
  - FT-7 CI pipelines (PR checks, image builds)
  - FT-8 Automated functional and E2E tests (Playwright)
  - FT-9 Performance tests (k6)

## Non-functional needs

- Performance (to be confirmed in the EP-1 test plan): `/hello` and `/greeting` keep
  p95 < 500 ms and error rate < 1% under the k6 load profile.
- Security: no secrets in the repo or in `config.json`; tokens in memory only; private API
  rejects anything but a valid token.
- Portability: the whole app runs locally with `docker compose up`.
