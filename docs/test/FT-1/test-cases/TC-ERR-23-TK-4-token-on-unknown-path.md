# TC-ERR-23 A token does not change the not-found answer

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), "Not found under /backend" |
| Type | Security |
| Priority | Medium |
| Automated test | `playwright/tests/api/public/not-found.spec.ts`, test title `TC-ERR-23 a token does not change the not-found answer @api` |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/nope` with `Authorization: Bearer abc`.
- **Steps:** send the request.
- **Expected result:** the not-found response, not `401`.

**Not-found response** (the expected result named below):

- Status `404`.
- `Content-Type` contains `application/json`.
- Body is exactly `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`, with no
  other field.

Design: [test-design.md](../test-design.md).
