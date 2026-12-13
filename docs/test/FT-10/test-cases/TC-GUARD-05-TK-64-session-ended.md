# TC-GUARD-05 An ended Auth0 session leads to Login

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Visitor is redirected to Login" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** hint cookie set; the hidden and the full-page `/authorize` are both answered `error=login_required`.

**Steps:**

1. Open `/#/profile`.

**Expected result:** the app ends on `/#/login` with the **Login** button and no alert; exactly one full-page `/authorize` with `prompt=none` was sent.

Design: [test-design.md](../test-design.md).
