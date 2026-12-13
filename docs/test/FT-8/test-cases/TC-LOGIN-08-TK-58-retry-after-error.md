# TC-LOGIN-08 Login can be tried again after an error

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Try again after an error" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `GET /backend/v0/hello` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment); the browser is new (no cookies). No credentials are needed.

**Test data:** as in TC-LOGIN-04.

**Steps:**

1. Cancel a login as in TC-LOGIN-04.
2. Click **Login** in the `main` area again.

**Expected result:** a second `/authorize` request is sent, with a `state` different from the first.

Design: [test-design.md](../test-design.md).
