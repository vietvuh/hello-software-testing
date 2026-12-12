# TC-COMPOSE-08 Compose fails when .env is missing
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 2.7 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Negative |
| Priority | Medium |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** `docker/config.json` exists; `.env` does not.
**Test data:** No `.env`.
**Steps:**
1. Run `docker compose up`.
**Expected result:** Compose fails and reports the missing `.env` file. No container starts.
Design: [test-design.md](../test-design.md).
