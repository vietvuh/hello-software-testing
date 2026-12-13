# TC-GUARD-09 A cancelled login, then a retry, still returns to Profile

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Return to Profile after login" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** no cookies; the first full-page `/authorize` is answered `error=access_denied`, the second with a `code`.

**Steps:**

1. Open `/#/profile`.
2. Click **Login**.
3. On the login page, which shows "Login did not complete. Please try again.", click **Login** again.

**Expected result:** the app ends on `/#/profile`, signed in.

Design: [test-design.md](../test-design.md).
