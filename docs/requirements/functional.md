# Functional requirements

`<backend>` = backend host and port (default `localhost:8000`); `<frontend>` = frontend
host and port (default `localhost:5173`). Exact JSON contracts are in
[product.md](../../.kiro/steering/product.md).

## Backend API

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-APP-01 | `GET http://<backend>/backend/v0/hello` is public and returns `200` with `{"message": "Welcome to <name from environment>"}`. | S1, S4 | Agreed ("Welcome", DEC-11) | FT-5, FT-1 (spec) |
| REQ-APP-02 | `GET http://<backend>/backend/v0/greeting` is private and requires `Authorization: Bearer <token>`. | S1 | Agreed | FT-9, FT-1 (spec) |
| REQ-APP-03 | With a valid token, `/greeting` returns `200` with `{"message": "Hello <name of user from the JWT>"}`. | S1 | Agreed | FT-12 |
| REQ-APP-04 | With an invalid token, `/greeting` returns `401` with `{"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`. | S1 | Agreed | FT-9 |
| REQ-APP-05 | With a missing token, `/greeting` returns `401` with `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}`. | S1 | Agreed | FT-9 |
| REQ-APP-06 | Authorization uses OIDC with **Auth0** as the IdP. Auth0 holds the user pool and issues the tokens; the backend only verifies the Auth0 JWT access token. | S1, S3, R1, S9 | Agreed (DEC-02) | FT-3 (setup), FT-8, FT-9 |
| REQ-APP-07 | The user's name for `/greeting` comes from the Auth0 access token claims. | S1, S3 | Proposed (custom claim via Auth0 Action, DEC-04) | FT-3 |
| REQ-APP-08 | A public health check is provided at `/backend/v0/health`. | S1 | Agreed (path spelling see OQ-01) | FT-1 (TK-5) |
| REQ-APP-09 | Any illegal endpoint or unsupported HTTP method under `http://<backend>/backend/*` returns `404` with `{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}`. `OPTIONS` on a known path is allowed and returns `204` (DEC-21); CORS preflights follow REQ-APP-24. Paths outside `/backend/*` are not in scope. | S1 | Agreed (DEC-21) | FT-1 (TK-4), FT-5 |
| REQ-APP-10 | An OpenAPI document describes all listed APIs, kept in `backend/api/`, with a readable Markdown version so no extra tool is needed to read it. | S4, S12, S13 | Agreed (DEC-12) | FT-1 (TK-2) |
| REQ-APP-24 | The backend supports CORS, including the browser's preflight (`OPTIONS`) request, so a frontend on a different origin (host or port) can call it. Only configured origins are allowed. They are set with `CORS_ALLOWED_ORIGINS` (comma separated, default `http://localhost:5173`), as an environment variable or in a `.env` file. | S17 | Agreed (DEC-22; details DEC-23 proposed) | FT-1 (TK-31), FT-5 |

## Frontend

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-APP-11 | The frontend has a Landing page, a Login page and a Profile page. | S1 | Agreed | FT-4 (landing), FT-2 (route placeholders) |
| REQ-APP-12 | A `config.json` (default in `frontend/public/`, replaced at runtime by Docker Compose or a Kubernetes ConfigMap) defines the backend URL (`backendUrl`) and IdP (Auth0) settings, and is downloaded from `http://<frontend>/config.json` when the app first loads in the browser. | S1, S3, S4, S15 | Agreed (DEC-16, DEC-17) | FT-2 |
| REQ-APP-13 | `http://<frontend>/` is the landing page; for visitors it calls `GET /backend/v0/hello` and shows the message. | S1, S4 | Agreed | FT-4 |
| REQ-APP-14 | The landing page has a top bar with a **Login** button that takes the user to the login page. | S1, S4 | Agreed | FT-4 |
| REQ-APP-15 | The login page (`http://<frontend>/#/login`) has a login button; clicking it redirects to the IdP (Auth0) using the OAuth 2.0 Authorization Code flow. | S1, S3, S9 | Agreed (URL format DEC-19) | FT-8 |
| REQ-APP-16 | After a successful login the user returns to `http://<frontend>/`; the page calls `/backend/v0/greeting` and shows the Hello message instead of the welcome message. | S1 | Agreed | FT-12 |
| REQ-APP-17 | When signed in, the top bar shows **Profile** (to `http://<frontend>/#/profile`) and **Logout**. | S1 | Agreed | FT-12 |
| REQ-APP-18 | When signed in, the Profile page shows the user information from the JWT in the frontend. | S1, S10 | Agreed | FT-11 |
| REQ-APP-19 | Logout ends the session and returns the user to the visitor view. | S1 | Proposed (behaviour detail is ours) | FT-8 |
| REQ-APP-22 | When the user is not signed in, opening the Profile page redirects to the Login page. | S10 | Agreed | FT-10 |
| REQ-APP-23 | On a fresh load of the landing page or the login page, if the user still has an Auth0 session, the app obtains new tokens automatically (Authorization Code flow with `prompt=none`) without a click; if not, the landing page shows the welcome message and the login page shows the Login button. Tokens stay in memory. | S11 | Agreed | FT-13 |

## Identity provider setup

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-APP-20 | An Auth0 application is set up that allows login and redirects back to the example app, following [Auth0 Getting Started](../references/Auth0-Getting-Started.md). | S3, S4, R1 | Agreed | FT-3 |

## Security

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-APP-21 | The backend verifies every private API token with Auth0: RS256 signature against the tenant JWKS, issuer, audience and expiry. The backend never issues tokens. | S9, R1 | Agreed | FT-9 |
