# TC-CORS-03 Responses to an allowed origin are readable, errors included

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), "Error responses are readable by the frontend" |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/public/cors.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/health`, `GET /backend/v0/nope` and `POST /backend/v0/health`, each with
  `Origin: http://localhost:5173`.
- **Steps:** send each request.
- **Expected result:** the usual status and body (`200`, `404`, `404`), plus
  `Access-Control-Allow-Origin: http://localhost:5173`; no `Access-Control-Allow-Credentials`.

Design: [test-design.md](../test-design.md).
