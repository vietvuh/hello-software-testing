# TC-SHELL-03 The top bar with Login is on every page

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-17](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-17-app-shell-and-routes.md), "Top bar" |
| Related tasks | [TK-44](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/app-shell.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** rows: `/`, `/#/login`, `/#/profile`, `/#/nope`.

**Steps:**

1. Open the URL of the row.
2. Look at the top bar (banner).

**Expected result:** the banner shows an app title (wording not asserted) and a **Login** control whose link target ends with `#/login`.

Design: [test-design.md](../test-design.md).
