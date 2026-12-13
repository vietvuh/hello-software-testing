# TC-LAND-18 Login, greeting, profile and logout in one flow

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Task / AC | [TK-62](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md), "Profile button", "After logout the greeting is gone" |
| Related tasks | [TK-63](../../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-63-e2e-signed-in-landing-page.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/secured/signed-in-landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend (with its real `config.json`) and the backend are running; the Auth0 tenant and test user are set up as in the [test design](../test-design.md#test-environment); the browser starts with no cookies.

**Test data:** the test user.

**Steps:**

1. Log in as in TC-LAND-16.
2. Click **Profile**.
3. Click **Logout**.

**Expected result:** after step 2 the URL ends in `/#/profile`; after step 3 the app is on `/` with the welcome message and **Login**, and the greeting is nowhere on the page.

Design: [test-design.md](../test-design.md).
