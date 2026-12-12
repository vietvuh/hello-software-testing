# TC-CONFIG-01 The app requests config.json once and starts

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Valid config" |
| Related tasks | [TK-42](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/config.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** the valid config.

**Steps:**

1. Start recording requests whose path is `/config.json`.
2. Open `/`.
3. Wait for the welcome message of the stubbed `/hello` as the page heading.

**Expected result:** exactly one `GET /config.json` was made; the welcome message and the top bar **Login** are visible; "Configuration error" is not shown.

Design: [test-design.md](../test-design.md).
