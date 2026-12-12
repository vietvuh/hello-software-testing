# TC-HEALTH-09 The backend shows healthy and the probe works in the distroless image
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Task / AC | [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md), scenarios 4.7, 4.8 of the [detailed acceptance criteria](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria) |
| Related tasks | [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md) |
| Type | Positive |
| Priority | High |
| Automated test | Not yet (Blocked on TK-50, the backend health probe) |
**Preconditions:** Docker is installed; `.env` and `docker/config.json` hold valid values for an Auth0 test tenant; TK-50 is merged and a backend image with the probe exists.
**Test data:** Image built by `backend/Dockerfile`.
**Steps:**
1. Run `docker compose up --build -d` and wait for the start period.
2. Run `docker compose ps`.
**Expected result:** The backend shows `healthy`, although the image has no shell or HTTP client, so the probe runs inside the binary.
**Blocked:** the health check needs the probe sub-command of the backend binary ([TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)). See OQ-1 in the test design.

Design: [test-design.md](../test-design.md).
