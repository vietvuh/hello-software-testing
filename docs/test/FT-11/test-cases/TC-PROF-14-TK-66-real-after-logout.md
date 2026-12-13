# TC-PROF-14 After logout the information is gone

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "After logout the information is gone" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Security |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/secured/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies. No trace, video or screenshot.

**Test data:** the test user.

**Steps:**

1. Log in from the landing page and click **Profile**.
2. Click **Logout**.
3. Press Back.

**Expected result:** after step 2 the welcome message and **Login**; after step 3 the name, email and user ID are nowhere on the page.

Design: [test-design.md](../test-design.md).
