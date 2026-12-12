# TC-COMPOSE-03 .env.example documents the variables and holds no real value
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 2.1, 2.2, 2.6, 6.1, 8.1, 8.3 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Type | Security |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** the repository is checked out.
**Test data:** `.env.example`, `docker-compose.yml`.
**Steps:**
1. Read `.env.example`.
2. Search `.env.example`, `docker-compose.yml`, `docker-compose.ghcr.yml` and `docker/config.json.tmp` for a real tenant domain, client id, audience or token.
**Expected result:** `.env.example` lists `APP_NAME`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS` (set to `http://localhost:5173`) and both host port variables (defaults 5173 and 8000), each with a comment. All values are placeholders. No file searched holds a real Auth0 value or token, and `docker-compose.yml` has no Auth0 literal.
Design: [test-design.md](../test-design.md).
