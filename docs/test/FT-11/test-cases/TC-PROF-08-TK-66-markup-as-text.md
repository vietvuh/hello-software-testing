# TC-PROF-08 Markup in a claim is shown as text

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Task / AC | [TK-66](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md), "Claims are shown as text" |
| Related tasks | [TK-67](../../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-67-e2e-profile-user-information.md) (automation) |
| Type | Security |
| Priority | Medium |
| Automated test | Not yet: planned `playwright/tests/e2e/public/profile.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** `name`, `nickname` = `<img src=x onerror="window.__injected=true">`.

**Steps:**

1. Open `/#/profile`.

**Expected result:** the characters are visible as written; the card holds no image; `window.__injected` is not set.

Design: [test-design.md](../test-design.md).
