# TC-LOGIN-09 A test user signs in from the landing page

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Successful login" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser is new (no cookies).

**Test data:** the test user (`AUTH0_TEST_USERNAME`, `AUTH0_TEST_PASSWORD`).

**Steps:**

1. Open `/`.
2. Click **Login** in the top bar.
3. Click **Login** in the `main` area.
4. Sign in on Auth0 (accept the consent page if shown).

**Expected result:** the browser is back on `http://localhost:5173/` with no `code` or `state` in the URL; the top bar shows **Logout** and no **Login**; the welcome message is shown; no alert.

Design: [test-design.md](../test-design.md).
