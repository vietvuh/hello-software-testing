# TC-PROF-07 Long and non-ASCII values stay readable

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Unusual values stay readable" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Boundary |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** rows: `name` of 200 characters without spaces; `email` of 200 characters; `name` = `Nguyễn Thị Ánh`. Viewport 360 × 800.

**Steps:**

1. Open `/#/profile`.

**Expected result:** the whole value is in the card, the page has no horizontal scrolling; for `Nguyễn Thị Ánh` the initials are `NÁ`.

Design: [test-design.md](../test-design.md).
