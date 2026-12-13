# TC-PROF-01 The profile shows the claims of the ID token

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Show user information" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** the [standard claims](../test-design.md#test-environment).

**Steps:**

1. Open `/#/profile`.

**Expected result:** the `Profile` heading; a card with the heading `Test Student`; Email `test.student@example.com` with `Verified`; Nickname `test.student`; User ID `stub|user`; Session expires 1 Jan 2100, 00:00.

Design: [test-design.md](../test-design.md).
