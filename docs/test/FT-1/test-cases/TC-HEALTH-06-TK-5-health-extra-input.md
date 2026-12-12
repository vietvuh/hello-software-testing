# TC-HEALTH-06 Health check ignores extra client input

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-5](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md), "Health check" |
| Type | Positive |
| Priority | Low |
| Automated test | `playwright/tests/api/public/health.spec.ts`, test title `TC-HEALTH-06 health check ignores extra client input: <row> @api` |

- **Preconditions:** the backend is running; base URL `http://localhost:8000`.
- **Test data:** `GET /backend/v0/health?verbose=1`; `GET /backend/v0/health` with
  `Accept: application/xml`.
- **Steps:** send each request.
- **Expected result:** status `200`; `Content-Type` contains `application/json`; body
  `{"status":"UP"}`.

Design: [test-design.md](../test-design.md).
