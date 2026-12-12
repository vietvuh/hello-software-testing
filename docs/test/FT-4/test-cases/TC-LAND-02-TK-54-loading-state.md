# TC-LAND-02 A loading indicator is shown while the message is loading

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Task / AC | [TK-54](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md), "Loading" |
| Related tasks | [TK-55](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md) (automation) |
| Type | State transition |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); `GET /backend/v0/hello` is stubbed as below.

**Test data:** the stub holds the response until the test releases it with `200` `{"message": "Welcome to Hello Testing"}`.

**Steps:**

1. Open `/` and wait until `/hello` is requested.
2. Check the page.
3. Release the response.

**Expected result:** before the release: a loading indicator (role `status`), **Login** visible, no page heading and no alert. After it: the heading "Welcome to Hello Testing" and no loading indicator.

Design: [test-design.md](../test-design.md).
