# TC-COMPOSE-02 Host ports default to 5173 and 8000 and can be changed
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 1.3, 2.5, 6.2, 6.3 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Boundary |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out; `.env` and `docker/config.json` exist (copied from their templates).
**Test data:** Port variables unset; then `FRONTEND_HOST_PORT=5174`, `BACKEND_HOST_PORT=8001`.
**Steps:**
1. Unset both port variables (remove them from `.env`) and run `docker compose config`.
2. Set `FRONTEND_HOST_PORT=5174` and `BACKEND_HOST_PORT=8001` and run `docker compose config` again.
**Expected result:** Defaults: frontend publishes host 5173 to container 5173, backend host 8000 to container 8000. Changed: frontend host 5174 to container 5173, backend host 8001 to container 8000, and the backend `PORT` environment variable stays `"8000"`.
Design: [test-design.md](../test-design.md).
