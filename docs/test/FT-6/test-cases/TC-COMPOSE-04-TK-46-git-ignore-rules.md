# TC-COMPOSE-04 Local .env and docker/config.json are not committed
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 2.3, 3.3, 8.2 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md) |
| Type | Security |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out.
**Test data:** Paths `.env`, `docker/config.json`, `.env.example`, `docker/config.json.tmp`.
**Steps:**
1. Run `git check-ignore .env docker/config.json`.
2. Run `git check-ignore .env.example docker/config.json.tmp`.
**Expected result:** The first command lists both paths. The second lists nothing, so the templates stay tracked.
Design: [test-design.md](../test-design.md).
