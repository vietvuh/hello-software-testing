# TC-LAND-05 Reloading after a failure shows the message

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Task / AC | [TK-54](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md), "Recovery" |
| Related tasks | [TK-55](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md) (automation) |
| Type | State transition |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); `GET /backend/v0/hello` is stubbed as below.

**Test data:** first `404`, then `200` `{"message": "Welcome to Hello Testing"}`.

**Steps:**

1. Open `/` and wait for the alert.
2. Change the stub to the second answer.
3. Reload the page.

**Expected result:** after the reload the heading "Welcome to Hello Testing" is shown and the alert is gone.

Design: [test-design.md](../test-design.md).
