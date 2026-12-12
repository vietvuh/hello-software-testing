# TC-ERR-20 HEAD on a known path returns 404

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-4](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md), "Not found under /backend" |
| Type | Negative |
| Priority | Low |
| Automated test | `playwright/tests/api/public/not-found.spec.ts` (`@api`) |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `HEAD /backend/v0/health`.
- **Steps:** send the request.
- **Expected result:** status `404`; `Content-Type` contains `application/json`; empty body,
  because a `HEAD` response never has one.

Design: [test-design.md](../test-design.md).
