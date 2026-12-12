# TC-STACK-01 The stack starts and both services answer
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), scenarios 1.4, 1.5, 1.6 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md) |
| Type | Positive |
| Priority | High |
| Automated test | Manual: a command-line check of the Compose stack, outside the `@api` and `@e2e` suites |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant.
**Test data:** Default ports.
**Steps:**
1. Run `docker compose up --build -d` at the repository root.
2. Request `GET http://localhost:5173/`.
3. Request `GET http://localhost:8000/backend/v0/health`.
**Expected result:** Both images are built from `frontend/` and `backend/`, both services start, the first request returns `200` and the second returns `200` with `{ "status": "UP" }`.
Design: [test-design.md](../test-design.md).
