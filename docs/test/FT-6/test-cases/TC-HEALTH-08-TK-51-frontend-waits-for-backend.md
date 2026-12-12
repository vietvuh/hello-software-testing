# TC-HEALTH-08 The frontend starts only after the backend is healthy
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md), scenarios 4.4, 4.5 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md) |
| Type | State transition |
| Priority | High |
| Automated test | Not yet (Blocked on TK-50, the backend health probe) |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant; TK-50 is merged and a backend image with the probe exists.
**Test data:** Running stack; compare container start times with `docker inspect`.
**Steps:**
1. Run `docker compose up -d`.
2. While `docker compose ps` shows the backend as `starting`, check the frontend container.
3. Wait until the backend is `healthy`, then check the frontend again.
**Expected result:** While the backend is `starting` the frontend container is not started. After the backend becomes healthy the frontend starts, and its start time is later than the backend health transition.
**Blocked:** the health check needs the probe sub-command of the backend binary ([TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)). See OQ-1 in the test design.

Design: [test-design.md](../test-design.md).
