# TC-LAND-08 A signed-in user sees the greeting instead of the welcome message

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Task / AC | [TK-62](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md), "Greeting for a signed-in user" |
| Related tasks | [TK-63](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/signed-in-landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** `/greeting` answers `200 {"message": "Hello Test Student"}`.

**Steps:**

1. Open `/`.

**Expected result:** the page heading is "Hello Test Student"; `GET /greeting` was called with `Authorization: Bearer <the access token>`; `GET /hello` was not called.

Design: [test-design.md](../test-design.md).
