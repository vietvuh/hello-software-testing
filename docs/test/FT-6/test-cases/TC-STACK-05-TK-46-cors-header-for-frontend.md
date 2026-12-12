# TC-STACK-05 The backend allows the local frontend origin
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 7.2 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** `Origin: http://localhost:5173`; `CORS_ALLOWED_ORIGINS=http://localhost:5173`.
**Steps:**
1. Start the stack.
2. Request `GET http://localhost:8000/backend/v0/hello` with header `Origin: http://localhost:5173`.
**Expected result:** The response has `Access-Control-Allow-Origin: http://localhost:5173`.
Design: [test-design.md](../test-design.md).
