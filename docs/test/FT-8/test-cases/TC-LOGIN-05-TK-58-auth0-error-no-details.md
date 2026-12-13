# TC-LOGIN-05 An Auth0 error shows a message without technical details

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Auth0 reports an error" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** Auth0 stub sends the browser back with `error=server_error`, the request `state` and `error_description=<img src=x onerror=alert(1)> internal failure`.

**Steps:**

1. Open `/#/login`.
2. Click **Login** in the `main` area.

**Expected result:** an alert says "Login did not complete. Please try again."; neither the error code nor the description is on the page; no image is added and no dialog opens; the **Login** button is shown.

Design: [test-design.md](../test-design.md).
