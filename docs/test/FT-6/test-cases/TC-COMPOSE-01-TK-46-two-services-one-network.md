# TC-COMPOSE-01 Compose defines the frontend and backend on one network
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 1.1, 1.2 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out; `.env` and `docker/config.json` exist (copied from their templates).
**Test data:** Default `docker-compose.yml`.
**Steps:**
1. Run `docker compose config --services`.
2. Run `docker compose config` and read the `networks` of each service.
**Expected result:** The first command lists exactly `frontend` and `backend`. Both services are attached to the same network.
Design: [test-design.md](../test-design.md).
