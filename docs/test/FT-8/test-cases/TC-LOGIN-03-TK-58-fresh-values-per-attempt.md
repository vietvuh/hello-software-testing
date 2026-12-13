# TC-LOGIN-03 Every login attempt uses new state, nonce and code challenge

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Redirect to Auth0" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Security |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** two attempts in two new browser contexts.

**Steps:**

1. In the first context open `/#/login`, click **Login** and record the `/authorize` parameters.
2. Repeat in the second context.

**Expected result:** `state`, `nonce` and `code_challenge` all differ between the two requests.

Design: [test-design.md](../test-design.md).
