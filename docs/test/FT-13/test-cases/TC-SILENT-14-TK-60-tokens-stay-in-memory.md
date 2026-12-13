# TC-SILENT-14 After a silent login no token is stored

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Tokens stay in memory" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies.

**Test data:** the test user; the token values from the `/oauth/token` response of the silent login.

**Steps:**

1. Log in through the app.
2. Reload and wait for **Logout**.
3. Read `localStorage`, `sessionStorage`, IndexedDB and the cookies of the app origin.

**Expected result:** none holds a token value or a JWT; the hint cookie value is `true`.

Design: [test-design.md](../test-design.md).
