# TC-LOGIN-04 Cancelling on Auth0 returns to the app signed out with a message

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "User cancels on Auth0" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** Auth0 stub sends the browser back with `error=access_denied`, `error_description=User did not authorize the request` and the `state` of the request.

**Steps:**

1. Open `/#/login`.
2. Click **Login** in the `main` area.

**Expected result:** the URL ends with `/#/login` and holds no `code`, `state` or `error` parameter; an alert says "Login did not complete. Please try again."; the top bar shows **Login** and no **Logout**; no request was sent to `/oauth/token`.

Design: [test-design.md](../test-design.md).
