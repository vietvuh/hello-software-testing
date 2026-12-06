# Decisions and open questions

## Decision log

| ID | Date | Decision | Status | Affects |
| --- | --- | --- | --- | --- |
| DEC-01 | 2026-12-06 | With GitHub as IdP, the backend exchanges the login code and issues its own JWT (`/auth/token`, `/auth/refresh`), because GitHub tokens are not JWTs and GitHub's token endpoint needs a secret and blocks browser calls. | Superseded by DEC-02 | REQ-APP-06 |
| DEC-02 | 2026-12-06 | Auth0 replaces GitHub as the IdP. The SPA uses Authorization Code + PKCE against Auth0 directly; the backend validates Auth0 access tokens via JWKS. No backend login endpoints. | Agreed | REQ-APP-06, 15, REQ-CON-03 |
| DEC-03 | 2026-12-06 | Frontend uses hash routes (`/#login`, `/#profile`). | Proposed (OQ-04) | REQ-APP-15, 17 |
| DEC-04 | 2026-12-06 | The user's name reaches the access token through an Auth0 post-login Action adding a namespaced claim. | Proposed | REQ-APP-07 |
| DEC-05 | 2026-12-06 | Backlog stays in repo docs until the product owner asks to sync to GitHub Project 2; sync runs with the owner's `gh` CLI. | Agreed | REQ-PRC-06 |
| DEC-06 | 2026-12-06 | The talk outline is published at `docs/talk/` without its private prep checklist. | Agreed | REQ-PRC-07 |

## Open questions

| ID | Question | Our current reading | Affects |
| --- | --- | --- | --- |
| OQ-01 | Spelling in the original spec. | `heath` → `health`; "Wellcome" → "Welcome"; `frontend-build` builds the frontend image; the second "backend cd flows" heading means frontend CI flows. | REQ-APP-01, 08, REQ-DEL-09 |
| OQ-02 | Is "OpenAPI on `/backend/api-spec`" a repo folder or an HTTP endpoint? | Folder `backend/api-spec/`. If also served over HTTP, that path is exempt from the 404 rule. | REQ-APP-10, 09 |
| OQ-03 | `config.json` `url` field. | It is the **backend** base URL (S1 example showed the frontend address). | REQ-APP-12 |
| OQ-04 | Login page URL: `/login` or `/#login`? | `/#login`, matching `/#profile`. | REQ-APP-15 |
| OQ-05 | Material UI implements Material Design 2; the linked guidance is Material Design 3. | MUI with an M3-inspired theme. | REQ-NFR-04 |
| OQ-06 | Behaviour when the name environment variable for `/hello` is not set. | Not decided. | REQ-APP-01 |
| OQ-07 | How CI tests get Auth0 tokens for a signed-in user. | Dedicated test tenant and user; method decided in the Playwright feature. | REQ-TST-07 |
| OQ-08 | Should the tentative talk date stay in the public outline? | Kept for now. | REQ-PRC-07 |
