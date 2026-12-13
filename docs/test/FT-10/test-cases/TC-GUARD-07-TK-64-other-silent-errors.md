# TC-GUARD-07 Other silent errors lead to Login

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Visitor is redirected to Login" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** hint cookie set; rows: the hidden request is answered `error=consent_required`, `error=interaction_required`.

**Steps:**

1. Open `/#/profile`.

**Expected result:** the app ends on `/#/login` with the **Login** button and no alert; no full-page `/authorize` is sent.

Design: [test-design.md](../test-design.md).
