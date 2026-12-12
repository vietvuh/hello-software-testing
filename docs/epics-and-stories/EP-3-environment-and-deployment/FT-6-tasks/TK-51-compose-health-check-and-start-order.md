# TK-51 Compose health check and start order

| Field | Value |
| --- | --- |
| Issue | [#77](https://github.com/vietvuh/hello-software-testing/issues/77) |
| Feature | [FT-6](../FT-6-local-environment-docker-compose.md) |
| Status | Draft (blocked by TK-50) |
| Requirements | REQ-DEL-05, REQ-APP-08 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-46, TK-50 |
| Estimate | S |

## Description

**Blocked until TK-50 is merged and a backend image with the probe is built.** Then, in
`docker-compose.yml`, add to `backend` a `healthcheck` with
`test: ["CMD", "/backend", "-healthcheck"]` (confirm path and flag with TK-50),
`interval: 10s`, `timeout: 3s`, `retries: 5`, `start_period: 5s`. Change the `frontend`
`depends_on.backend.condition` from `service_started` to `service_healthy` and remove the
interim comment. Update the README troubleshooting if needed.

Implements spec tasks 6.1 and 6.2.

## Acceptance criteria

Scenarios 4.1 to 4.8 and 2.8 in
[FT-6](../FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria).

```gherkin
Scenario: Frontend waits for the backend
  Given the backend is in state "starting"
  Then the frontend container is not started
  When the backend becomes healthy
  Then the frontend container starts

Scenario: Healthy status is visible
  Given the stack is up
  When I run "docker compose ps"
  Then backend shows "healthy"

Scenario: Backend never becomes healthy
  Given AUTH0_DOMAIN is empty in .env
  When I run "docker compose up"
  Then the frontend never starts
  And the command exits non-zero and reports the backend as unhealthy
```

## Test cases
[Test design](../../../test/FT-6/test-design.md).
- [TC-HEALTH-07](../../../test/FT-6/test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) Compose declares the backend health check and the start order
- [TC-HEALTH-08](../../../test/FT-6/test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md) The frontend starts only after the backend is healthy
- [TC-HEALTH-09](../../../test/FT-6/test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md) The backend shows healthy and the probe works in the distroless image
- [TC-HEALTH-10](../../../test/FT-6/test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) A backend that never becomes healthy stops the start
- [TC-STACK-01](../../../test/FT-6/test-cases/TC-STACK-01-TK-46-start-the-stack.md) The stack starts and both services answer (related)

## Definition of done

- [ ] TK-50 merged and image published
- [ ] Compose file updated and merged through a PR
- [ ] Acceptance criteria checked
