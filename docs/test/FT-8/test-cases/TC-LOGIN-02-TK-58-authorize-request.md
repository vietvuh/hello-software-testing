# TC-LOGIN-02 Login sends an Authorization Code request with PKCE

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Redirect to Auth0" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** the stubbed `config.json`.

**Steps:**

1. Open `/#/login`.
2. Click **Login** in the `main` area.
3. Read the URL of the request sent to `/authorize`.

**Expected result:** the request goes to `https://<domain>/authorize` with `response_type=code`; `client_id`, `audience` and `redirect_uri` equal the config; `scope` holds `openid`, `profile`, `email` and `offline_access`; `state`, `nonce` and `code_challenge` are not empty; `code_challenge_method=S256`; there is no `client_secret`, no `code_verifier` and no `prompt`.

Design: [test-design.md](../test-design.md).
