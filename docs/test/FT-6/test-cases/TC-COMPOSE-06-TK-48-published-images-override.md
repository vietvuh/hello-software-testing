# TC-COMPOSE-06 The override selects the published images and keeps the rest
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-48](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md), scenarios 5.1, 5.3, 5.4 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out; `.env` and `docker/config.json` exist (copied from their templates).
**Test data:** `IMAGE_TAG` unset, then `IMAGE_TAG=<commit SHA>`.
**Steps:**
1. Run `docker compose -f docker-compose.yml -f docker-compose.ghcr.yml config` with `IMAGE_TAG` unset.
2. Repeat with `IMAGE_TAG` set to a commit SHA.
3. Compare the merged `env_file`, mounts, health check, start order and ports with the base file.
**Expected result:** Frontend uses `ghcr.io/vietvuh/hello-software-testing/fe` and backend `ghcr.io/vietvuh/hello-software-testing/be`, with tag `latest` when unset and the SHA when set. No `build` key remains. All other settings are unchanged.
Design: [test-design.md](../test-design.md).
