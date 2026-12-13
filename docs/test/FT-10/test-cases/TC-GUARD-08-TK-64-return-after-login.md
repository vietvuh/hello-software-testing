# TC-GUARD-08 Login after the redirect returns to Profile

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Return to Profile after login" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** no cookies; the full-page `/authorize` is answered with a `code`, `/oauth/token` with tokens.

**Steps:**

1. Open `/#/profile`.
2. On the login page click **Login**.

**Expected result:** the app ends on `/#/profile` with the `Profile` heading and **Logout**; `/greeting` was not requested.

Design: [test-design.md](../test-design.md).
