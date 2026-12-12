# TC-LAND-07 Markup in the message is shown as text

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Task / AC | [TK-54](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md), "Message is plain text" |
| Related tasks | [TK-55](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md) (automation) |
| Type | Security |
| Priority | Low |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); `GET /backend/v0/hello` is stubbed as below.

**Test data:** `200` `{"message": "Welcome to <img src=x onerror=alert(1)>"}`.

**Steps:**

1. Start watching for browser dialogs.
2. Open `/`.

**Expected result:** the heading shows the text exactly, including `<img src=x onerror=alert(1)>`; the main area holds no image; no dialog opens.

Design: [test-design.md](../test-design.md).
