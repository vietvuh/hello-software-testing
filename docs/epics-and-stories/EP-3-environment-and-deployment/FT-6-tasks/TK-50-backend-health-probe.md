# TK-50 Backend health probe sub-command

| Field | Value |
| --- | --- |
| Issue | [#76](https://github.com/vietvuh/hello-software-testing/issues/76) |
| Feature | [FT-6](../FT-6-local-environment-docker-compose.md) (backend task, done in `backend/`) |
| Status | Draft |
| Requirements | REQ-DEL-05, REQ-APP-08 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-5, TK-7 |
| Blocks | TK-51 (spec task 6 of `.kiro/specs/ft-6-local-environment-docker-compose/`) |
| Estimate | S |

## Description

The backend image is distroless (`gcr.io/distroless/static:nonroot`): no shell, `curl` or
`wget`, so a Compose health check has nothing to run. Add a probe sub-command to the
backend binary (for example `/backend -healthcheck`). It requests
`GET http://127.0.0.1:<PORT>/backend/v0/health`, exits `0` on status `200` and non-zero on
any other status, connection error or timeout (short, fixed timeout). Confirm the binary
path and flag name here, because TK-51 uses them.

This is a **backend** task: implement it only inside `backend/` (code, unit tests,
`backend/design/` and the image), in its own pull request, never in the FT-6 Compose pull
requests. The FT-6 spec does not edit `backend/`.

## Acceptance criteria

```gherkin
Scenario: Probe succeeds against a healthy server
  Given the backend is running on port 8000
  When I run the probe sub-command in the same container
  Then it exits with code 0

Scenario: Probe fails when the server is down
  Given no server listens on the configured port
  When I run the probe sub-command
  Then it exits with a non-zero code within the timeout

Scenario: Probe fails on a non-200 status
  Given the health endpoint answers a status other than 200
  When I run the probe sub-command
  Then it exits with a non-zero code

Scenario: Works in the distroless image
  Given the image built by backend/Dockerfile
  When I run "docker run --rm hello-be /backend -healthcheck" against a running container
  Then no shell or HTTP client is needed

Scenario: Normal start unchanged
  When I start the backend without the flag
  Then it serves the API exactly as before
```

## Test cases
No functional case of its own: backend unit tests cover the probe. Cases that depend on it:
[Test design](../../../test/FT-6/test-design.md).
- [TC-HEALTH-07](../../../test/FT-6/test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) Compose declares the backend health check and the start order (related)
- [TC-HEALTH-08](../../../test/FT-6/test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md) The frontend starts only after the backend is healthy (related)
- [TC-HEALTH-09](../../../test/FT-6/test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md) The backend shows healthy and the probe works in the distroless image (related)
- [TC-HEALTH-10](../../../test/FT-6/test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) A backend that never becomes healthy stops the start (related)

## Definition of done

- [ ] Sub-command, unit tests and `backend/design/` update merged through a PR with green CI
- [ ] Image containing the probe built and published (`:latest`)
- [ ] Binary path and flag reported on TK-51
- [ ] Acceptance criteria checked
