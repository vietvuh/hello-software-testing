# TC-ERR-19 Unsupported method on a known path returns 404, not 405

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), "Not found under /backend" |
| Type | Negative |
| Priority | High |
| Automated test | `playwright/tests/api/public/not-found.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `POST`, `PUT`, `PATCH`, `DELETE`, `PROPFIND` on `/backend/v0/health`.
- **Steps:** send each request.
- **Expected result:** the not-found response, and no `Allow` header.

**Not-found response** (the expected result named below):

- Status `404`.
- `Content-Type` contains `application/json`.
- Body is exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`, with no
  other field.

Design: [test-design.md](../test-design.md).
