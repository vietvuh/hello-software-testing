# TC-LAND-13 A failed greeting keeps the user signed in

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Task / AC | [TK-62](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md), "Greeting not available" |
| Related tasks | [TK-63](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/signed-in-landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** Rows for `/greeting`: `500`; connection failure; `200 {}`; `200` with a body that is not JSON.

**Steps:**

1. Open `/`.
2. Wait up to 15 s.

**Expected result:** an alert "Your greeting is not available right now. Please try again later." with no status, code or response text; **Profile** and **Logout** stay; no welcome message.

Design: [test-design.md](../test-design.md).
