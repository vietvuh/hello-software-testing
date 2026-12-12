# TC-STACK-03 config.json is served unchanged and edits need no rebuild
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md), scenarios 3.6, 3.8 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** `docker/config.json`; an edit that changes `scope` to a different valid string.
**Steps:**
1. Start the stack and request `GET http://localhost:5173/config.json`.
2. Compare the body byte for byte with `docker/config.json` (`cmp`).
3. Edit `docker/config.json`, then request `/config.json` again without rebuilding.
**Expected result:** First request: `200` and a body identical to the file. After the edit the next response has the new content and no rebuild or restart was needed.
Design: [test-design.md](../test-design.md).
