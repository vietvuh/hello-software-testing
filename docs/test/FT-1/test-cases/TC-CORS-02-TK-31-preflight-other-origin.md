# TC-CORS-02 Preflight from another origin gets no CORS headers

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), "Preflight from another origin" |
| Type | Security |
| Priority | High |
| Automated test | `playwright/tests/api/public/cors.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** `OPTIONS /backend/v0/health` with `Origin: http://evil.example` and
  `Access-Control-Request-Method: GET`.
- **Steps:** send the request.
- **Expected result:** status `204`; no header starting with `Access-Control-Allow-`.

Design: [test-design.md](../test-design.md).
