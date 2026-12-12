# TC-CONFIG-10 A new backendUrl is used after a reload

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-15](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md), "Replaced at runtime" |
| Related tasks | [TK-42](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) (automation) |
| Type | Positive |
| Priority | Medium |
| Automated test | Blocked: no page calls the backend until FT-4 ([open questions](../test-design.md#open-questions)) |

**Preconditions:** the frontend is running on `http://localhost:5173`; FT-4 is delivered.

**Test data:** `backendUrl` `http://a.test:8000`, then `http://b.test:8000`; `GET /backend/v0/hello` stubbed on both hosts, with CORS header, answering `{"message": "from A"}` and `{"message": "from B"}`.

**Steps:**

1. Stub `/config.json` with the first URL and open `/`.
2. Change the stub to the second URL.
3. Reload.

**Expected result:** first the page shows "from A"; after the reload it calls `http://b.test:8000/backend/v0/hello`, shows "from B" and makes no new call to `a.test`.

Design: [test-design.md](../test-design.md).
