# TC-GUARD-11 A visitor opens Profile, logs in and lands on it

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Visitor is redirected to Login", "Return to Profile after login" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Security |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/secured/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) is running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies. No trace, video or screenshot.

**Test data:** the test user.

**Steps:**

1. Open `/#/profile`.
2. Click **Login** and sign in on Universal Login (accept consent if asked).

**Expected result:** after step 1 the URL ends in `/#/login`; after step 2 it ends in `/#/profile` with the `Profile` heading.

Design: [test-design.md](../test-design.md).
