# TC-STACK-02 A value in .env reaches the backend
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 2.4 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** `APP_NAME=Demo`.
**Steps:**
1. Set `APP_NAME=Demo` in `.env` and start the stack.
2. Request `GET http://localhost:8000/backend/v0/hello`.
**Expected result:** Status `200` and body `{ "message": "Welcome to Demo" }`.
Design: [test-design.md](../test-design.md).
