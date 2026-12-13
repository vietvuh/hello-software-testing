# TC-PROF-05 Missing claims are shown as Not provided

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Claim is missing" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** rows: only `sub` (and the token claims); standard claims with `name` = `"  "`; without `nickname`; without `email`.

**Steps:**

1. Open `/#/profile`.

**Expected result:** every missing or blank item of the row reads `Not provided`; without `email` there is no badge; without a name the "Profile picture" is a person icon with no letters; no error, no empty value, no `undefined` or `null`.

Design: [test-design.md](../test-design.md).
