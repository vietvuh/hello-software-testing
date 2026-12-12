# TC-HEALTH-10 A backend that never becomes healthy stops the start
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md), scenarios 4.6, 2.8 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md) |
| Type | Negative |
| Priority | High |
| Automated test | Not yet (Blocked on TK-50, the backend health probe) |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant; TK-50 is merged and a backend image with the probe exists.
**Test data:** `AUTH0_DOMAIN` empty in `.env`.
**Steps:**
1. Empty `AUTH0_DOMAIN` in `.env`.
2. Run `docker compose up`.
**Expected result:** The backend stops with its configuration error or stays unhealthy. The frontend never starts. The command exits non-zero and reports the backend as unhealthy.
**Blocked:** the health check needs the probe sub-command of the backend binary ([TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)). See OQ-1 in the test design.

Design: [test-design.md](../test-design.md).
