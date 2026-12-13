# TC-GUARD-12 Log in from the landing page and reload Profile

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Login from the landing page", "Signed-in user stays on Profile" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/secured/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) is running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies. No trace, video or screenshot.

**Test data:** the test user.

**Steps:**

1. Log in starting from the landing page.
2. Click **Profile**.
3. Reload the page.

**Expected result:** after step 2 and after step 3 the URL ends in `/#/profile` with the `Profile` heading and **Logout**.

Design: [test-design.md](../test-design.md).
