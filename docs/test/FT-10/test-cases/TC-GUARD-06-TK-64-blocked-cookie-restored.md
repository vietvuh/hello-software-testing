# TC-GUARD-06 A blocked cookie still restores Profile

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Signed-in user stays on Profile" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** hint cookie set; the hidden request is answered `error=login_required`; the full-page request is answered with a `code`.

**Steps:**

1. Open `/#/profile`.

**Expected result:** one full-page `/authorize` with `prompt=none`; the app ends on `/#/profile`, signed in, with no click and no alert.

Design: [test-design.md](../test-design.md).
