# TC-SHELL-01 Each known route shows its page inside the app layout

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-17](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-17-app-shell-and-routes.md), "Routes" |
| Related tasks | [TK-44](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/app-shell.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** rows: `/` → the message of the stubbed `GET /backend/v0/hello`, "Welcome to Hello Testing"; `/#/login` → "Login"; `/#/profile` → "Login" (a visitor is sent on to the login page, [FT-10](../../FT-10/test-design.md)).

**Steps:**

1. Open the URL of the row.

**Expected result:** the heading of the row is visible in the main area, and the top bar is visible. No "Not found".

Design: [test-design.md](../test-design.md).
