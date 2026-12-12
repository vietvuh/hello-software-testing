# TC-SHELL-05 Back, forward and reload keep the right page

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-17](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-17-app-shell-and-routes.md), "Routes" (hash routes, DEC-03) |
| Related tasks | [TK-44](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) (automation) |
| Type | State transition |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/app-shell.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** `/` and `/#/login`.

**Steps:**

1. Open `/`.
2. Click **Login** in the top bar.
3. Go back.
4. Go forward.
5. Reload.

**Expected result:** after step 3: URL `/`, the welcome message of the stubbed `/hello`. After step 4: `/#/login`, "Login". After step 5: still `/#/login`, "Login".

Design: [test-design.md](../test-design.md).
