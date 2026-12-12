# TC-STACK-04 The landing page shows the welcome message from the local backend
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 7.1 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet (Playwright `@e2e`) |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** Default ports; `APP_NAME` set in `.env`.
**Steps:**
1. Start the stack.
2. Open `http://localhost:5173/` in a browser.
**Expected result:** The page shows the `message` returned by `GET http://localhost:8000/backend/v0/hello`, "Welcome to <APP_NAME>".
Design: [test-design.md](../test-design.md).
