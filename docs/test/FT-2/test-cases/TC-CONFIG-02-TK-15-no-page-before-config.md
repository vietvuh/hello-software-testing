# TC-CONFIG-02 No page is rendered before config.json arrives

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Valid config" (requested before rendering pages) |
| Related tasks | [TK-42](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) (automation) |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/e2e/public/config.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`.

**Test data:** the valid config, held back by the stub until the test releases it.

**Steps:**

1. Stub `/config.json` so that the response is held.
2. Open `/` and wait until the request for `/config.json` is made.
3. Check the page.
4. Release the response.

**Expected result:** while the response is held, there is no "Welcome" heading, no top bar **Login** and no "Configuration error"; after the release, the heading and **Login** appear.

Design: [test-design.md](../test-design.md).
