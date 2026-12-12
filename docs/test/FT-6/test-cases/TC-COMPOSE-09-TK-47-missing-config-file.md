# TC-COMPOSE-09 Missing docker/config.json gives the documented symptom
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md), scenarios 3.7 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Negative |
| Priority | Medium |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** `.env` exists; `docker/config.json` does not.
**Test data:** No `docker/config.json`.
**Steps:**
1. Run `docker compose up --build -d`.
2. Request `GET http://localhost:5173/config.json`.
3. Compare with the troubleshooting text in the README.
4. Run `docker compose down` and remove the directory Docker created at `docker/config.json`.
**Expected result:** Either Compose fails, or Docker creates a directory at `docker/config.json` and `/config.json` does not return the config (404). The behaviour matches the README troubleshooting text.
Design: [test-design.md](../test-design.md).
