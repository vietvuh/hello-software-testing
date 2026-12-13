# TC-LAND-12 A rejected token signs the user out

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Task / AC | [TK-62](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md), "Rejected token" |
| Related tasks | [TK-63](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/signed-in-landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** `/greeting` answers `401`. Rows: `ERR_ILLEGAL_TOKEN`, `ERR_TOKEN_REQUIRED`.

**Steps:**

1. Open `/`.
2. Reload the page.

**Expected result:** the welcome message and **Login** are shown, no **Profile** or **Logout**, no alert and no error text; the browser did not leave the app; the hint cookie is gone; the reload sends no request to Auth0.

Design: [test-design.md](../test-design.md).
