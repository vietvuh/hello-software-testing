# TC-STACK-06 A busy host port makes the start fail
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 6.6 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Negative |
| Priority | Low |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant; port 5173 is in use by another process.
**Test data:** Port 5173 occupied.
**Steps:**
1. Run `docker compose up`.
**Expected result:** The command fails with the Docker error for the port that is already allocated or bound.
Design: [test-design.md](../test-design.md).
