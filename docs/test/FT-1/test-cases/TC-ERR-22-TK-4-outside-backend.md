# TC-ERR-22 Paths outside /backend do not use the shared body

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), description (REQ-APP-09 covers `/backend/*` only) |
| Type | Boundary |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/not-found.spec.ts`, test title `TC-ERR-22 paths outside /backend do not use the shared body: GET <path> @api` |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET` on `/`, `/backendx`, `/BACKEND/v0/health`.
- **Steps:** send each request.
- **Expected result:** status `404`; the body has no `error-code` field.

Design: [test-design.md](../test-design.md).
