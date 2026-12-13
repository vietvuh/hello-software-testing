# TC-GUARD-13 After logout Profile is not reachable

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "After logout Profile is no longer reachable" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/secured/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) is running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies. No trace, video or screenshot.

**Test data:** the test user.

**Steps:**

1. Log in starting from the landing page and click **Profile**.
2. Click **Logout** and wait for the welcome message.
3. Open `/#/profile`.

**Expected result:** the URL ends in `/#/login` with the **Login** button; no `Profile` heading.

Design: [test-design.md](../test-design.md).
