# TC-COMPOSE-05 Config template holds public placeholders and is mounted read-only
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md), scenarios 3.1, 3.2, 3.4, 3.5, 7.3 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out; `.env` and `docker/config.json` exist (copied from their templates).
**Test data:** `docker/config.json.tmp`.
**Steps:**
1. Read `docker/config.json.tmp`.
2. Run `cp docker/config.json.tmp docker/config.json`.
3. Run `docker compose config` and read the `frontend` volumes.
**Expected result:** The template has only `backendUrl`, `domain`, `clientId`, `audience`, `redirectUri` and `scope`, no secret. `backendUrl` is `http://localhost:8000` (a host URL, not a container name) and `redirectUri` is `http://localhost:5173/`. The copy exists. `docker/config.json` is bind-mounted read-only at `/usr/share/nginx/html/config.json`.
Design: [test-design.md](../test-design.md).
