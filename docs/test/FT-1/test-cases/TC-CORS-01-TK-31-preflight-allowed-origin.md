# TC-CORS-01 Preflight from an allowed origin is accepted

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), "Preflight from an allowed origin", "HEAD is not advertised" |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/public/cors.spec.ts` (`@api`) |

- **Preconditions:** the backend is running with `CORS_ALLOWED_ORIGINS=http://localhost:5173`; base URL `http://localhost:8000`.
- **Test data:** `OPTIONS` on `/backend/v0/health` and `/backend/v0/nope`, each with
  `Origin: http://localhost:5173`, `Access-Control-Request-Method: GET` and
  `Access-Control-Request-Headers: authorization`.
- **Steps:** send each request.
- **Expected result:** status `204` and an empty body; `Access-Control-Allow-Origin` is
  `http://localhost:5173`; `Access-Control-Allow-Methods` includes `GET` and not `HEAD`;
  `Access-Control-Allow-Headers` includes `Authorization` and `Content-Type`; no
  `Access-Control-Allow-Credentials`.

Design: [test-design.md](../test-design.md).
