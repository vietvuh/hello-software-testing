# TC-LAND-03 A backend error shows a friendly message

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Task / AC | [TK-54](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md), "Backend unavailable" |
| Related tasks | [TK-55](../../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-55-e2e-landing-page.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/landing.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); `GET /backend/v0/hello` is stubbed as below.

**Test data:** rows: `404` with the `ERR_NOT_FOUND` body; `500` with an HTML body `<h1>Internal Server Error</h1>`; connection aborted.

**Steps:**

1. Open `/` with the row.

**Expected result:** an alert with exactly "The welcome message is not available right now. Please try again later."; no page heading and no loading indicator; the top bar and **Login** are visible. No status code, error code or text from the response is shown. A `5xx` or aborted call is retried first, so allow up to 10 s.

Design: [test-design.md](../test-design.md).
