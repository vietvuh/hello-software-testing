# TC-CONFIG-03 A changed config.json is picked up on reload, without a rebuild

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Replaced at runtime" |
| Related tasks | [TK-42](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) (automation) |
| Type | State transition |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/config.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`.

**Test data:** two rows. Row A: valid config, then `404`. Row B: `404`, then valid config.

**Steps:**

1. Stub `/config.json` with the first answer and open `/`.
2. Check the screen.
3. Change the stub to the second answer (no restart, no rebuild).
4. Reload the page.

**Expected result:** after step 4 `/config.json` has been requested a second time and the screen follows the new answer. Row A: app, then "Configuration error". Row B: "Configuration error", then the app.

Design: [test-design.md](../test-design.md).
