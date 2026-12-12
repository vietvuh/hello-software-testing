# TC-ERR-21 Unsupported method on an unknown path returns ERR_NOT_FOUND

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), "Not found under /backend" |
| Type | Negative |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/not-found.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `POST /backend/v0/nope` with body `{}`; `OPTIONS /backend/v0/nope`
  with no `Origin` header (so it is not a CORS preflight).
- **Steps:** send each request.
- **Expected result:** the not-found response.

**Not-found response** (the expected result named below):

- Status `404`.
- `Content-Type` contains `application/json`.
- Body is exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`, with no
  other field.

Design: [test-design.md](../test-design.md).
