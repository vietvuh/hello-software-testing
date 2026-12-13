# TC-SILENT-13 After logout a new tab is not signed in

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "After logout" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies.

**Test data:** the test user.

**Steps:**

1. Log in through the app.
2. Click **Logout**.
3. Open `/` in a new tab.

**Expected result:** the new tab shows **Login**; it sends no request to the Auth0 domain; no hint cookie is left.

Design: [test-design.md](../test-design.md).
