# TC-HEALTH-04 Health check returns 200 UP

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-5](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md), "Health check" |
| Type | Positive |
| Priority | High |
| Automated test | `playwright/tests/api/public/health.spec.ts`, test title `TC-HEALTH-04 health check returns 200 UP @api` |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/health`.
- **Steps:** send the request.
- **Expected result:** status `200`; `Content-Type` contains `application/json`; body is
  exactly `{"status":"UP"}`, with no other field.

Design: [test-design.md](../test-design.md).
