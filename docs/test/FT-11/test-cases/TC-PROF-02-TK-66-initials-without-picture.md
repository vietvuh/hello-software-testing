# TC-PROF-02 Initials are shown without a picture

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Claim is missing" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the standard claims; rows for `name`: `Test Student` → `TS`; `Ada` → `A`; `maria de la cruz` → `MC`.

**Steps:**

1. Open `/#/profile`.

**Expected result:** the "Profile picture" shows the initials of the row, and the card holds no image.

Design: [test-design.md](../test-design.md).
