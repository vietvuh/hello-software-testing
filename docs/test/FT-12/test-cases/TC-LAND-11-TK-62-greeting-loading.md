# TC-LAND-11 A loading state is shown while the greeting is fetched

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Task / AC | [TK-62](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md), "Loading the greeting" |
| Related tasks | [TK-63](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/signed-in-landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json`, `/hello`, `/greeting` and Auth0 are stubbed, and the user is signed in as described in the [test design](../test-design.md#test-environment). No credentials are needed.

**Test data:** `/greeting` is held, then answers as in TC-LAND-08.

**Steps:**

1. Open `/`.
2. Check the page while the request is held.
3. Release the request.

**Expected result:** while held: a loading indicator (role `status`) in `main`, no welcome message and no alert. After release: the greeting.

Design: [test-design.md](../test-design.md).
