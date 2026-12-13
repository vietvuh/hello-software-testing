# Decisions and open questions
## Decision log
| ID | Date | Decision | Status | Affects |
| --- | --- | --- | --- | --- |
| DEC-01 | 2026-12-06 | Withdrawn. It belonged to the earlier GitHub-only design and no longer applies; see DEC-02. | Withdrawn | — |
| DEC-02 | 2026-12-06 | **Auth0 is the IdP and holds the user pool.** Auth0 authenticates users and issues the tokens (ID, access, refresh). The SPA logs in with Authorization Code + PKCE against Auth0 directly. The backend only verifies the Auth0 JWT access token (signature via Auth0 JWKS, issuer, audience, expiry); it has no login or token endpoints. Setup: [Auth0 Getting Started](../references/Auth0-Getting-Started.md). | Agreed | REQ-APP-06, 15, 20, REQ-CON-03 |
| DEC-03 | 2026-12-06 | Frontend uses React Router hash routes: `/`, `/#/login`, `/#/profile` (DEC-19). | Agreed | REQ-APP-15, 17 |
| DEC-04 | 2026-12-06 | The user's name reaches the access token through an Auth0 post-login Action adding a namespaced claim. Replaced by DEC-31. | Withdrawn | REQ-APP-07 |
| DEC-05 | 2026-12-06 | Backlog stays in repo docs until the product owner asks to sync to GitHub Project 2; sync runs with the owner's `gh` CLI. | Agreed | REQ-PRC-06 |
| DEC-06 | 2026-12-06 | The talk outline is published at `docs/talk/` without its private prep checklist. | Agreed | REQ-PRC-07 |
| DEC-07 | 2026-12-06 | EP-4 covers only authentication and authorization (login, logout, token verification). The personal greeting and signed-in top bar extend the landing page (EP-2, FT-12); the Profile page is its own epic (EP-5). | Proposed | REQ-APP-03, 16 to 18, 22 |
| DEC-08 | 2026-12-06 | Silent login uses the Auth0 session (hint cookie `auth0.<clientId>.is.authenticated` + `prompt=none`); tokens stay in memory, refresh tokens are not stored in `localStorage`. | Agreed | REQ-APP-23, REQ-NFR-01 |
| DEC-09 | 2026-12-06 | Backend uses Echo v5 (current stable major), not v4. | Agreed | REQ-CON-01, FT-1 |
| DEC-10 | 2026-12-06 | FT-1's sample handler is the real `/health` endpoint and the 404 rule is built into the skeleton, so FT-1 delivers REQ-APP-08 and REQ-APP-09. | Agreed | REQ-APP-08, 09, FT-1 |
| DEC-11 | 2026-12-06 | The welcome message is "Welcome to <APP_NAME>" ("Wellcome" was a typo). | Agreed | REQ-APP-01 |
| DEC-12 | 2026-12-06 | The OpenAPI spec and its Markdown version live in `backend/api/` (`openapi.yaml`, `README.md`). | Agreed | REQ-APP-10, TK-2 |
| DEC-13 | 2026-12-06 | Kubernetes manifests (`backend/deploy/k8s/`) stay in the backend design as future work; not built now. | Agreed | REQ-DEL-11 |
| DEC-14 | 2026-12-06 | Frontend uses MUI (Material UI) v7+ with a Material 3 theme, per the frontend design reference. | Agreed | REQ-NFR-04, FT-2 |
| DEC-15 | 2026-12-06 | Each task stays inside its own service folder: backend tasks in `backend/`, frontend tasks in `frontend/` (exceptions in AGENTS.md). | Agreed | REQ-PRC-10 |
| DEC-16 | 2026-12-06 | The `config.json` backend URL key is `backendUrl`. | Agreed | REQ-APP-12 |
| DEC-17 | 2026-12-06 | `config.json` defaults live in `frontend/public/config.json` (React/Vite convention); Docker Compose or a Kubernetes ConfigMap injects the real file at runtime. Replaces the original "config folder". | Agreed | REQ-APP-12 |
| DEC-18 | 2026-12-06 | Frontend uses Node.js 26 LTS (local, CI, Docker build stage). | Agreed | REQ-CON-02, FT-2 |
| DEC-19 | 2026-12-06 | Follow React Router's hash URL format: `/#/login` and `/#/profile` (not `/#/login`). No extra redirect from the old form. | Agreed | REQ-APP-15, 17, 22 |
| DEC-20 | 2026-12-11 | The frontend runs on port 5173 (Vite's default) instead of 3000, for both the dev server and the container. | Agreed | REQ-DEL-05, FT-2, FT-3, FT-6, FT-7 |
| DEC-21 | 2026-12-12 | `OPTIONS` on a known path under `/backend/*` returns `204 No Content`, because browsers need it for the CORS preflight. It is the exception to the unsupported-method rule; A plain `OPTIONS` (not a preflight) on an unknown path still returns `404 ERR_NOT_FOUND`. Amended 2026-12-12: preflights are covered by DEC-23. | Agreed | REQ-APP-09, TK-4 |
| DEC-22 | 2026-12-12 | The frontend is on a different origin from the backend, so the backend supports CORS with preflight, and the allowed origins are configurable by environment variable and `.env` file. | Agreed | REQ-APP-24, TK-31 |
| DEC-23 | 2026-12-12 | CORS details: the backend reads `backend/.env` itself at start-up; a real environment variable wins over the file; a missing file is not an error; a preflight gets `204` on any path under `/backend/*`, and only allowed origins get the `Access-Control-Allow-*` headers. | Agreed | REQ-APP-24, 09, TK-31 |
| DEC-24 | 2026-12-12 | The Playwright project lives in `playwright/` at the repository root, not `test/playwright/`; `test/` keeps the k6 tests. | Agreed | REQ-TST-03, 04, 08, 09, REQ-PRC-01, FT-7 |
| DEC-25 | 2026-12-12 | Signed-in Playwright tests log in once through the browser (Authorization Code + PKCE): E2E tests reuse the session, API tests reuse the captured access token. The password-grant test client (TK-29) is then needed for k6 only. | Proposed | REQ-TST-07, OQ-07, TK-29 |
| DEC-26 | 2026-12-12 | `CORS_ALLOWED_ORIGINS` accepts only exact origins (`scheme://host[:port]`). `*`, other wildcards and malformed entries stop the backend at start-up. | Agreed | REQ-APP-24, TK-31, OQ-22 |
| DEC-27 | 2026-12-12 | When `APP_NAME` is not set, or is blank (empty or only spaces), the backend starts and `/hello` uses the name `Hello Software Testing`. | Agreed | REQ-APP-01, FT-5 |
| DEC-28 | 2026-12-12 | Landing page: the message from `/hello` is the page heading. While it is loading, a loading indicator is shown. If the call fails or the answer has no usable `message`, the page shows an alert "The welcome message is not available right now. Please try again later." with no technical details; the top bar stays. | Agreed | REQ-APP-13, 14, FT-4 |
| DEC-29 | 2026-12-12 | Token checks: 60 seconds of clock skew on `exp` and `nbf`; the `Bearer` scheme ignores letter case; an empty `Authorization` header counts as a missing token; a token without `sub` is illegal. | Agreed | REQ-APP-04, 05, 21, TK-56 |
| DEC-30 | 2026-12-12 | Signed-in Playwright tests log in with the Authorization Code flow and PKCE driven by the `setup` project itself: it opens Auth0 `/authorize`, fills in Universal Login, reads the code from the redirect and exchanges it at `/oauth/token`. The frontend is not needed, so API tests do not wait for FT-8. It replaces the "through the app" part of DEC-25. E2E tests of login still go through the app (FT-8). | Agreed | REQ-TST-07, OQ-07, TK-57 |
| DEC-31 | 2026-12-13 | The user's name reaches the access token in the claim `full-name`, added by an Auth0 post-login Action. `/greeting` answers `Hello <full-name>`, or `Hello <sub>` when the claim is absent or empty. | Agreed | REQ-APP-07, FT-12, TK-27 |
| DEC-32 | 2026-12-13 | FT-8 adds the **Logout** button: a signed-in user's top bar shows Logout instead of Login. FT-12 adds the Profile link and the greeting. | Proposed | REQ-APP-19, FT-8, FT-12 |
| DEC-33 | 2026-12-13 | Every failed login (cancel, Auth0 error, `state` mismatch, refused code exchange) shows on the login page "Login did not complete. Please try again." with no technical details. | Proposed | REQ-APP-15, FT-8 |
| DEC-34 | 2026-12-13 | A silent login that gets no answer is given up after 10 seconds (the SDK default is 60), and the visitor view is shown. | Proposed | REQ-APP-23, FT-13 |
| DEC-35 | 2026-12-13 | When `/greeting` answers `401`, the app signs the user out locally (no redirect to Auth0) and shows the visitor view. | Proposed | REQ-APP-16, FT-12 |
| DEC-36 | 2026-12-13 | When `/greeting` fails in any other way, the landing page shows "Your greeting is not available right now. Please try again later." with no technical details, and the user stays signed in. | Proposed | REQ-APP-16, FT-12 |
| DEC-37 | 2026-12-13 | A visitor redirected from `/#/profile` to the login page returns to `/#/profile` after signing in, also after an attempt that Auth0 refused (cancel or error). A login started anywhere else ends on `/`. | Proposed | REQ-APP-22, FT-10, OQ-11 |
| DEC-38 | 2026-12-13 | The full-page `prompt=none` check (FT-13) also runs on a fresh load of `/#/profile`, not only of the landing and login pages. | Proposed | REQ-APP-22, 23, FT-10 |
| DEC-39 | 2026-12-13 | The profile card shows picture or initials, name, email with verification badge, nickname, user ID and "Session expires", which is the `exp` of the ID token. Access-token claims are not shown (OQ-12 stays open). | Proposed | REQ-APP-18, FT-11 |
| DEC-40 | 2026-12-13 | A missing or blank claim reads "Not provided". Without a usable picture the initials of the first and last word of the name are shown, without a name a person icon. The email badge is "Verified" or "Not verified" after `email_verified`, and absent when the claim or the email is. | Proposed | REQ-APP-18, FT-11 |
## Open questions
| ID | Question | Our current reading | Affects |
| --- | --- | --- | --- |
| OQ-01 | Spelling in the original spec. | `heath` → `health`; `frontend-build` builds the frontend image; the second "backend cd flows" heading means frontend CI flows. ("Welcome" is decided, DEC-11.) | REQ-APP-08, REQ-DEL-09 |
| OQ-02 | Should the backend also serve the OpenAPI spec over HTTP (folder is decided: `backend/api/`, DEC-12)? | Not for now. If served, that path is exempt from the 404 rule. | REQ-APP-10, 09 |
| OQ-06 | Behaviour when the name environment variable for `/hello` is not set. | Answered: the default `Hello Software Testing` is used (DEC-27). | REQ-APP-01 |
| OQ-07 | How CI tests get Auth0 tokens for a signed-in user. | Playwright: browser login in a `setup` project, for API and E2E tests (DEC-25, proposed). k6: the test-only password-realm client (FT-3 TK-29) with test users (TK-28). | REQ-TST-07 |
| OQ-08 | Should the tentative talk date stay in the public outline? | Kept for now. | REQ-PRC-07 |
| OQ-09 | Run local tests from the host (Node, k6 installed) or in containers via a Compose `test` profile? | Support both; containers as default. | REQ-DEL-10 |
| OQ-10 | Login button label on the login page: "Login" or "Login with Auth0"? | "Login". | REQ-APP-15 |
| OQ-11 | After signing in from the Profile redirect, return to `/#/profile` or always to `/`? | Return to `/#/profile`. | REQ-APP-22 |
| OQ-12 | Should the Profile page also show decoded access-token claims (audience, scopes, expiry) as a teaching aid? | Not decided. | REQ-APP-18 |
| OQ-13 | Third-party-cookie mitigation for silent login: Auth0 custom domain, top-level `prompt=none` redirect, or both? | Top-level redirect as fallback now; custom domain when deployed. | REQ-APP-23 |
| OQ-21 | Auth0 tenant name and region (sets `AUTH0_DOMAIN`). | Not decided. | REQ-APP-06 |
| OQ-23 | How large is the clock-skew allowance for `exp` and `nbf` (FT-9 says "small")? | Answered: 60 seconds (DEC-29). | REQ-APP-21, FT-9 |
| OQ-24 | Is a lower-case `bearer` scheme accepted, and is an empty `Authorization` header a missing or an illegal token? | Answered: `bearer` is accepted and an empty header counts as missing (DEC-29). | REQ-APP-04, 05 |
| OQ-25 | FT-8 says logout ends the session through `/oidc/logout`; `logout()` of the Auth0 React SDK calls `/v2/logout`. Which one? | Use the SDK default: checked in TK-58, `/v2/logout` ends the Auth0 session and returns to `/`. | REQ-APP-19, FT-8 |
| OQ-26 | The SDK hint cookie expires after one day. Should it last as long as the Auth0 session (`sessionCheckExpiryDays`)? | Keep the default until the tenant session lifetime is decided. | REQ-APP-23, FT-13 |
| OQ-27 | Should a rejected token also end the Auth0 session? With DEC-35 the next click on **Login** signs in again without a password. | Keep the Auth0 session. | REQ-APP-16, FT-12 |
| OQ-28 | For database users the `full-name` claim is the e-mail address, so the greeting shows it. Is that the intended name? | Show what the API sends. | REQ-APP-07, FT-12, TK-27 |
| OQ-22 | May `CORS_ALLOWED_ORIGINS` be the wildcard `*`? | Answered: no, it is rejected at start-up (DEC-26). | REQ-APP-24 |
