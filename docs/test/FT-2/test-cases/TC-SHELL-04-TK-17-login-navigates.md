# TC-SHELL-04 Login in the top bar opens the login page without reloading the app

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-17](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-17-app-shell-and-routes.md), "Top bar" |
| Related tasks | [TK-44](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/app-shell.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** the valid config.

**Steps:**

1. Open `/`.
2. Click **Login** in the top bar.

**Expected result:** the URL ends with `/#/login`; the "Login" heading is visible; `/config.json` was requested only once in the whole test.

Design: [test-design.md](../test-design.md).
