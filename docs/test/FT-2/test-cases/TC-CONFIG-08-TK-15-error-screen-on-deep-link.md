# TC-CONFIG-08 Bad config shows the error screen on every route

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Bad config" |
| Related tasks | [TK-43](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/config-errors.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`.

**Test data:** `/config.json` answers `404`; rows: `/#/login`, `/#/profile`, `/#/nope`.

**Steps:**

1. Stub `/config.json`.
2. Open the URL of the row.

**Expected result:** the text "Configuration error" is visible; the page is not blank; no top bar **Login** and no page heading (one starting with "Welcome", "Login", "Profile") is shown; no "Not found" heading either.

Design: [test-design.md](../test-design.md).
