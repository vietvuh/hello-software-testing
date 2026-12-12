# TC-ERR-18 Near misses of a known path return ERR_NOT_FOUND

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), "Not found under /backend" |
| Type | Boundary |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/not-found.spec.ts`, test title `TC-ERR-18 near misses of a known path return ERR_NOT_FOUND: GET <path> @api` |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET` on `/backend/v0/health/`, `/backend/v0/healthz`,
  `/backend/v0/HEALTH`, `/backend//v0/health`.
- **Steps:** send each request.
- **Expected result:** the not-found response; never `200`.

**Not-found response** (the expected result named below):

- Status `404`.
- `Content-Type` contains `application/json`.
- Body is exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`, with no
  other field.

Design: [test-design.md](../test-design.md).
