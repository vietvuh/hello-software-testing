# TC-STACK-08 The stack runs from the published images without a local build
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-48](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md), scenarios 5.2 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md) |
| Type | Positive |
| Priority | Medium |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant; the `ghcr.io` images exist and can be pulled.
**Test data:** Command from the README.
**Steps:**
1. Run `docker compose -f docker-compose.yml -f docker-compose.ghcr.yml up -d`.
2. Run `docker compose ps` and repeat the requests of TC-STACK-01.
**Expected result:** Both services start from the `ghcr.io` images, nothing is built, and both URLs answer `200`.
Design: [test-design.md](../test-design.md).
