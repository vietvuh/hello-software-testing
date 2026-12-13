# TC-PROF-13 No real token is shown or stored

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Token is not shown" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/secured/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies. No trace, video or screenshot.

**Test data:** the test user and the tokens of the login.

**Steps:**

1. Log in from the landing page and click **Profile**.
2. Read the whole document and the browser storage.

**Expected result:** no access, refresh or ID token is in the page or in `localStorage`, `sessionStorage`, IndexedDB or readable cookies.

Design: [test-design.md](../test-design.md).
