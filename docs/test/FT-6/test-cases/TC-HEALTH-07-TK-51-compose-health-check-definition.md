# TC-HEALTH-07 Compose declares the backend health check and the start order
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md), scenarios 4.1, 4.2, 4.3 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet (Blocked on TK-50, the backend health probe) |
**Preconditions:** the repository is checked out; `.env` and `docker/config.json` exist (copied from their templates); TK-50 is merged and a backend image with the probe exists.
**Test data:** Final `docker-compose.yml`.
**Steps:**
1. Run `docker compose config`.
2. Read the `backend` `healthcheck` and the `frontend` `depends_on`.
**Expected result:** The health check calls `GET /backend/v0/health` on port 8000 (through the probe) and sets `interval`, `timeout`, `retries` and `start_period`. `frontend` depends on `backend` with condition `service_healthy`.
**Blocked:** the health check needs the probe sub-command of the backend binary ([TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)). See OQ-1 in the test design.

Design: [test-design.md](../test-design.md).
