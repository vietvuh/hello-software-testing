# TC-CORS-06 An origin close to the allowed one is not allowed

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), "Preflight from another origin" |
| Type | Boundary |
| Priority | High |
| Automated test | `playwright/tests/api/public/cors.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** `OPTIONS /backend/v0/health` with `Access-Control-Request-Method: GET` and each `Origin`:
  `http://localhost:5174`, `https://localhost:5173`, `http://localhost`,
  `http://localhost.evil.example:5173`, `null`.
- **Steps:** send one request per origin.
- **Expected result:** `204` with no `Access-Control-Allow-Origin` for every value.

Design: [test-design.md](../test-design.md).
