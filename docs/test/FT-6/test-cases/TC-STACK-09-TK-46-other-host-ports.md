# TC-STACK-09 The stack works on other host ports
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 6.5 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md), [TK-49](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-49-run-locally-docs.md) |
| Type | Positive |
| Priority | Medium |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** `FRONTEND_HOST_PORT=5174`, `BACKEND_HOST_PORT=8001`; `CORS_ALLOWED_ORIGINS`, `backendUrl` and `redirectUri` updated to match.
**Steps:**
1. Apply the changes listed in the README for a port change.
2. Run `docker compose up --build -d`.
3. Request `http://localhost:5174/` and `GET http://localhost:8001/backend/v0/health`.
**Expected result:** Both requests return `200`.
Design: [test-design.md](../test-design.md).
