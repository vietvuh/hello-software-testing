# TC-PROF-12 Log in from the landing page and see my information

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Login from the landing page", "Show user information" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/secured/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies. No trace, video or screenshot.

**Test data:** the test user; expected values from the ID token.

**Steps:**

1. Log in starting from the landing page.
2. Click **Profile**.

**Expected result:** the card shows the token's name, email and `sub`, the badge matching `email_verified`, and a "Profile picture".

Design: [test-design.md](../test-design.md).
