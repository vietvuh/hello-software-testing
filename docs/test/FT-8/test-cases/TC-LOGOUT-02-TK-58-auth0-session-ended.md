# TC-LOGOUT-02 After logout Auth0 asks for the credentials again

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Task / AC | [TK-58](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md), "Logout" |
| Related tasks | [TK-59](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-59-e2e-login-logout.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser is new (no cookies).

**Test data:** the test user.

**Steps:**

1. Log in as in TC-LOGIN-09.
2. Click **Logout** in the top bar.
3. Click **Login** in the top bar, then **Login** in the `main` area.

**Expected result:** the Auth0 login form is shown and asks for the user name or password; the browser does not return to the app signed in by itself.

Design: [test-design.md](../test-design.md).
