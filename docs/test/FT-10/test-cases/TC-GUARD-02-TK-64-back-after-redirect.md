# TC-GUARD-02 Back after the redirect does not loop to Login

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "The redirect is not a history step" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** no cookies.

**Steps:**

1. Open `/` and wait for the welcome message.
2. Change the address to `/#/profile` and wait for the login page.
3. Press Back.

**Expected result:** the app is on `/` with the welcome message; it does not return to `/#/login`.

Design: [test-design.md](../test-design.md).
