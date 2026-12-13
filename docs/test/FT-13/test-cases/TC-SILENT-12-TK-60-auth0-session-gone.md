# TC-SILENT-12 When the Auth0 session is gone the user is a visitor

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Task / AC | [TK-60](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md), "Auth0 session expired" |
| Related tasks | [TK-61](../../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-61-e2e-silent-login.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/silent-login.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies.

**Test data:** the test user; the session is ended by deleting the cookies of the Auth0 domain.

**Steps:**

1. Log in through the app.
2. Delete the Auth0 domain cookies, keeping the app cookies.
3. Open `/`.

**Expected result:** the app ends on `/` with the welcome message and **Login**; no alert; no Auth0 page stays on screen.

Design: [test-design.md](../test-design.md).
