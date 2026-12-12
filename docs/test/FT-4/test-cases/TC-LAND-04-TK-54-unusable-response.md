# TC-LAND-04 A 200 answer without a usable message is an error

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Task / AC | [TK-54](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md), "Unusable answer" |
| Related tasks | [TK-55](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md) (automation) |
| Type | Boundary |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); `GET /backend/v0/hello` is stubbed as below.

**Test data:** rows, all `200`: body `not json`; `{}`; `{"message": 1}`; `{"message": ""}`.

**Steps:**

1. Open `/` with the row.

**Expected result:** an alert with exactly "The welcome message is not available right now. Please try again later."; no page heading and no loading indicator; the top bar and **Login** are visible. The call is retried first, so allow up to 10 s.

Design: [test-design.md](../test-design.md).
