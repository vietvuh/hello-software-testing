# TC-CORS-05 Every listed origin is allowed

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), "Several origins" |
| Type | Positive |
| Priority | Medium |
| Automated test | Not yet (Playwright `@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS="http://a.test, http://b.test"`; base URL
  `http://localhost:8000`.
- **Test data:** `OPTIONS /backend/v0/health` with `Access-Control-Request-Method: GET` and each `Origin`:
  `http://a.test`, `http://b.test`, `http://localhost:5173`.
- **Steps:** send one request per origin.
- **Expected result:** `204` each time; `Access-Control-Allow-Origin` echoes `http://a.test` and `http://b.test`,
  and is absent for `http://localhost:5173`, which is no longer listed.

Design: [test-design.md](../test-design.md).
