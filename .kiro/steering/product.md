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
- **Signed-in user**: a visitor who has logged in through Auth0.
- **Students and lecturer** (the real audience): read the backlog, test cases and test code.

## Pages (frontend)

| Page | URL | Who | Behaviour |
| --- | --- | --- | --- |
| Landing | `http://<frontend:port>/` | everyone | Visitor: calls `GET /backend/v0/hello`, shows its `message`; top banner shows a **Login** button. Signed-in user: calls `GET /backend/v0/greeting`, shows its `message`; banner shows **Profile** and **Logout**. |
| Login | `http://<frontend:port>/#/login` | visitor | Shows a **Login** button that redirects to the Auth0 login page (OIDC Authorization Code flow with PKCE). On success the user lands back on `/`. |
| Profile | `http://<frontend:port>/#/profile` | signed-in user | Shows the user information carried in the Auth0 ID token (JWT), e.g. name, email, picture. |

- **Logout** clears the tokens from memory, ends the Auth0 session and returns to the
  visitor view of `/`.
- Tokens (access and refresh) are kept **in memory only**. A page reload or new tab drops them;
  while the user's Auth0 session lasts the app signs them in again automatically on the
  landing and login pages (silent login), otherwise they log in again.
- On first load the app downloads `http://<frontend:port>/config.json` and reads the
  backend URL and Auth0 settings from it (see `design.md`).

Landing page states (DEC-28): the `message` is the page heading; a loading indicator is shown
while waiting; if the call fails, an alert says "The welcome message is not available right now. Please try again later."
The top bar stays in every state.

## Backend API

Base URL: `http://<backend:port>/backend/v0`. Default port 8000. All bodies are JSON.
Field names, status codes, error codes and messages below are exact contracts that tests
assert.

### `GET /backend/v0/hello` (public)

`200 OK`

```json
{ "message": "Welcome to <APP_NAME>" }
```

`<APP_NAME>` comes from an environment variable on the backend. When it is not set, or is
blank, the name is `Hello Software Testing` (DEC-27).

### `GET /backend/v0/greeting` (private)

Requires `Authorization: Bearer <token>`.

| Case | Status | Body |
| --- | --- | --- |
| Valid Auth0 access token | `200 OK` | `{ "message": "Hello <name from JWT>" }` |
| Invalid token (bad signature, expired, wrong issuer or audience, malformed, wrong scheme) | `401 Unauthorized` | `{ "error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal" }` |
| Missing token (no header, or empty bearer) | `401 Unauthorized` | `{ "error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing" }` |

### `GET /backend/v0/health` (public)

`200 OK` while the service is up, e.g. `{ "status": "UP" }`.

### Not found

Any unknown path **or unsupported HTTP method** under `/backend/*` (for example
`POST /backend/v0/hello`, `GET /backend/v0/nope`, `GET /backend/v1/hello`):

`404 Not Found`

```json
{ "error-code": "ERR_NOT_FOUND", "error-message": "Page not Found" }
```

Exception: `OPTIONS` on a known path returns `204 No Content` with no body, so the browser's
CORS preflight works (see CORS below). A plain `OPTIONS` (not a preflight) on an unknown path
still returns the `404` above.

Paths outside `/backend/*` are not covered by this rule.

### CORS

The frontend is served from a different origin, so these rules apply to every path under
`/backend/*`. Allowed origins come from `CORS_ALLOWED_ORIGINS`: a comma separated list of
`scheme://host[:port]`. `*` and other wildcards are rejected, and the service does not start
with an invalid value (DEC-26).

A preflight is an `OPTIONS` request with `Origin` and `Access-Control-Request-Method`.

| Case | Response |
| --- | --- |
| Preflight from an allowed origin | `204`; `Access-Control-Allow-Origin` is that origin, `Access-Control-Allow-Methods` includes `GET`, `Access-Control-Allow-Headers` includes `Authorization` and `Content-Type` |
| Preflight from another origin | `204` with no `Access-Control-Allow-*` header |
| Any other request from an allowed origin, whatever the status | the normal response plus `Access-Control-Allow-Origin` |
| Any other request from another origin | the normal response with no `Access-Control-Allow-Origin`, so the browser blocks it |

The API uses bearer tokens, not cookies: `Access-Control-Allow-Credentials` is never sent.

## Backlog

Epics, features, stories and tasks live in
[`docs/epics-and-stories/`](../../docs/epics-and-stories/README.md). The backlog grows over
time; that folder is the source of truth for IDs and scope.

## Non-functional needs

- Performance (to be confirmed in the EP-1 test plan): `/hello` and `/greeting` keep
  p95 < 500 ms and error rate < 1% under the k6 load profile.
- Security: no secrets in the repo or in `config.json`; tokens in memory only; private API
  rejects anything but a valid token.
- Portability: the whole app runs locally with `docker compose up`.
