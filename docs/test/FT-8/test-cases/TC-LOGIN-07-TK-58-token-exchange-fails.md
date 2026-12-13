# TC-LOGIN-07 A failed code exchange leaves the user signed out

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Code exchange fails" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** the Auth0 stub sends the browser back with a `code` and the request `state`; `/oauth/token` answers `403` `{"error": "invalid_grant", "error_description": "Invalid authorization code"}`.

**Steps:**

1. Open `/#/login`.
2. Click **Login** in the `main` area.

**Expected result:** an alert says "Login did not complete. Please try again."; no response text is shown; the top bar shows **Login** and no **Logout**.

Design: [test-design.md](../test-design.md).
