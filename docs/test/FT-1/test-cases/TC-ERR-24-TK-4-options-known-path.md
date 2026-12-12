# TC-ERR-24 OPTIONS on a known path returns 204

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), "OPTIONS on a known path" (DEC-21) |
| Type | Positive |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/not-found.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `OPTIONS /backend/v0/health` twice: with no extra header, and as a CORS
  preflight (`Origin: http://localhost:5173`, `Access-Control-Request-Method: GET`).
- **Steps:** send each request.
- **Expected result:** status `204` and an empty body both times.

Design: [test-design.md](../test-design.md).
