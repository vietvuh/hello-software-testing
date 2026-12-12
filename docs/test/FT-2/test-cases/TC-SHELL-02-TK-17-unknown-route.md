# TC-SHELL-02 An unknown route shows the Not found page

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-17](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-17-app-shell-and-routes.md), "Routes": `#/nope` |
| Related tasks | [TK-44](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) (automation) |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/app-shell.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** rows: `/#/nope`; `/#/login/extra`.

**Steps:**

1. Open the URL of the row.

**Expected result:** the "Not found" heading is visible in the main area, the top bar is still shown, and the page is not blank.

Design: [test-design.md](../test-design.md).
