# TC-LAND-16 A test user logs in and is greeted by name

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Task / AC | [TK-62](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md), "Greeting for a signed-in user" |
| Related tasks | [TK-63](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/signed-in-landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies.

**Test data:** the test user. The expected name is the `full-name` claim of the access token, else `sub` (DEC-31).

**Steps:**

1. Open `/`, click **Login**, sign in on Auth0.

**Expected result:** back on `/`, the heading is "Hello <name>"; **Profile** and **Logout** are shown.

Design: [test-design.md](../test-design.md).
