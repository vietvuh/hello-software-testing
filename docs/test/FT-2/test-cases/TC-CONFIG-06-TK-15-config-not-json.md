# TC-CONFIG-06 config.json is not valid JSON

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Bad config": is not valid JSON |
| Related tasks | [TK-43](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md) (automation) |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/config-errors.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`.

**Test data:** rows, all with status `200`: empty body; truncated JSON `{"backendUrl": "http://localhost:8000",`; an HTML page `<!doctype html><html></html>`.

**Steps:**

1. Stub `/config.json` with the row.
2. Open `/`.

**Expected result:** the text "Configuration error" is visible; the page is not blank; no top bar **Login** and no page heading (one starting with "Welcome", "Login", "Profile") is shown.

Design: [test-design.md](../test-design.md).
