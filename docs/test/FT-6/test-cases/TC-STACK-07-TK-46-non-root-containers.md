# TC-STACK-07 Both containers run as a non-root user
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 8.4 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Security |
| Priority | Medium |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** Running stack.
**Steps:**
1. Start the stack.
2. Run `docker compose exec backend id` or `docker inspect` to read the user of each container (the backend image has no shell, so use `docker inspect`).
**Expected result:** Neither container runs as root. The user is the one defined in the image, and the Compose file sets no `user` override.
Design: [test-design.md](../test-design.md).
