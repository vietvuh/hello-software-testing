# TC-LOGOUT-01 Logout returns to the visitor landing page

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Logout" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser is new (no cookies).

**Test data:** the test user.

**Steps:**

1. Log in as in TC-LOGIN-09.
2. Click **Logout** in the top bar.

**Expected result:** a logout request is sent to the Auth0 domain (`/v2/logout` or `/oidc/logout`, see OQ-25) with the return address `http://localhost:5173/`; the browser ends on `/`; the top bar shows **Login** and no **Logout**; the welcome message is shown; storage holds no token.

Design: [test-design.md](../test-design.md).
