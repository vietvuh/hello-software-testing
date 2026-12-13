# TC-LOGIN-06 A callback with a state the app did not create is rejected

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "State mismatch is rejected" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** rows: (a) no login was started: open `/?code=forged-code&state=forged-state`; (b) a login was started, and the Auth0 stub sends the browser back with `code=forged-code&state=forged-state`.

**Steps:**

1. Run the row.

**Expected result:** no request is sent to `/oauth/token`; the URL ends with `/#/login` and holds no `code` or `state`; an alert says "Login did not complete. Please try again."; the top bar shows **Login**.

Design: [test-design.md](../test-design.md).
