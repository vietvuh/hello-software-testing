# TC-CONFIG-09 The served config.json holds no secrets

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), Description: "No secrets" (REQ-NFR-02) |
| Related tasks | [TK-42](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) (automation) |
| Type | Security |
| Priority | Medium |
| Automated test | `playwright/tests/e2e/public/config.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173` with its own `public/config.json` (no stub), created from `public/config.json.tmp` if it does not exist.

**Test data:** forbidden key names, any depth, any letter case: containing `secret`, `password`, `token` or `privatekey`.

**Steps:**

1. Request `/config.json`.
2. Collect every key name in the JSON.

**Expected result:** no key name matches.

Design: [test-design.md](../test-design.md).
