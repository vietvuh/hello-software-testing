# TC-GUARD-04 Loading is shown while the session is checked

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Task / AC | [TK-64](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md), "Loading while the session is checked" |
| Related tasks | [TK-65](../../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-65-e2e-profile-access-guard.md) (automation) |
| Type | Boundary |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile-guard.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed as in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** hint cookie set; the hidden request is held, then answered with a `code`.

**Steps:**

1. Open `/#/profile` with the hidden request held.
2. Check the page.
3. Release the request.

**Expected result:** while held: a loading indicator, URL `/#/profile`, no `Profile` or `Login` heading. After release: the `Profile` heading, URL unchanged.

Design: [test-design.md](../test-design.md).
