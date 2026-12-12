# TC-COMPOSE-07 The README has a complete Run locally section
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-49](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-49-run-locally-docs.md), scenarios 5.5, 6.4, 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 10.4 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md), [TK-48](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md) |
| Type | Positive |
| Priority | Medium |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out.
**Test data:** Root `README.md`.
**Steps:**
1. Open the "Run locally" section of `README.md`.
2. Check each item of the expected result.
**Expected result:** The section lists Docker with Compose v2, the Auth0 SPA application and API, the `cp` commands for `.env` and `docker/config.json`, `docker compose up --build`, both URLs, the stop command, the published-images command with `IMAGE_TAG`, the port variables and the values to change with them (`CORS_ALLOWED_ORIGINS`, `backendUrl`, `redirectUri`, Auth0 callback, logout and web origin lists), and the missing-config symptom (`/config.json` 404, "Configuration error") with its fix. The layout table lists the new root files.
Design: [test-design.md](../test-design.md).
