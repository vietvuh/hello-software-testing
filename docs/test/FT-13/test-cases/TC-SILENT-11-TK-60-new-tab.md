# TC-SILENT-11 A new tab is signed in

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Landing page restores the session", "Login page restores the session" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies.

**Test data:** the test user. Rows: the new tab opens `/`, `/#/login`.

**Steps:**

1. Log in through the app.
2. Open the address of the row in a new tab of the same browser.

**Expected result:** the new tab ends on `/` showing **Logout**, with no click.

Design: [test-design.md](../test-design.md).
