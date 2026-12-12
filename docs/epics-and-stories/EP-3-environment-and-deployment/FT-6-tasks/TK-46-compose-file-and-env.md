# TK-46 Compose file, .env.example and host ports

| Field | Value |
| --- | --- |
| Issue | [#72](https://github.com/vietvuh/hello-software-testing/issues/72) |
| Feature | [FT-6](../FT-6-local-environment-docker-compose.md) |
| Status | Draft |
| Requirements | REQ-DEL-05, REQ-DEL-11 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | FT-1, FT-2 (Dockerfiles) |
| Estimate | M |

## Description

Add `docker-compose.yml` at the repo root with services `frontend` and `backend` on one
network, built from `frontend/` and `backend/`. Backend settings come from an untracked
`.env` (`env_file`), with a committed `.env.example` (`APP_NAME`, `AUTH0_DOMAIN`,
`AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS=http://localhost:5173`, `LOG_LEVEL`, host port
variables, `IMAGE_TAG`). `PORT` is fixed to `8000` in the Compose file. Host ports come
from `FRONTEND_HOST_PORT` and `BACKEND_HOST_PORT`. No Auth0 literal in the Compose file.
Add `.env` to `.gitignore` if missing. Interim form: no health check, the frontend uses
`service_started` until TK-51.

Implements spec tasks 1.1, 1.3 and 2.1
(`.kiro/specs/ft-6-local-environment-docker-compose/`).

## Acceptance criteria

Scenarios 1.1 to 1.6, 2.1 to 2.8, 6.1 to 6.3, 6.5, 6.6, 7.1 to 7.3, 8.1 to 8.4 in
[FT-6](../FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria). Key ones:

```gherkin
Scenario: Start the stack
  Given .env and docker/config.json exist
  When I run "docker compose up --build"
  Then http://localhost:5173/ and http://localhost:8000/backend/v0/health return 200

Scenario: Missing .env
  Given no .env exists
  When I run "docker compose up"
  Then Compose reports the missing file

Scenario: Host port changed
  Given FRONTEND_HOST_PORT is 5174
  Then the frontend is published on host port 5174 and container port 5173
```

## Test cases
[Test design](../../../test/FT-6/test-design.md).
- [TC-COMPOSE-01](../../../test/FT-6/test-cases/TC-COMPOSE-01-TK-46-two-services-one-network.md) Compose defines the frontend and backend on one network
- [TC-COMPOSE-02](../../../test/FT-6/test-cases/TC-COMPOSE-02-TK-46-host-ports.md) Host ports default to 5173 and 8000 and can be changed
- [TC-COMPOSE-03](../../../test/FT-6/test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) .env.example documents the variables and holds no real value
- [TC-COMPOSE-04](../../../test/FT-6/test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md) Local .env and docker/config.json are not committed
- [TC-COMPOSE-08](../../../test/FT-6/test-cases/TC-COMPOSE-08-TK-46-missing-env-file.md) Compose fails when .env is missing
- [TC-STACK-01](../../../test/FT-6/test-cases/TC-STACK-01-TK-46-start-the-stack.md) The stack starts and both services answer
- [TC-STACK-02](../../../test/FT-6/test-cases/TC-STACK-02-TK-46-env-reaches-backend.md) A value in .env reaches the backend
- [TC-STACK-04](../../../test/FT-6/test-cases/TC-STACK-04-TK-46-landing-shows-welcome.md) The landing page shows the welcome message from the local backend
- [TC-STACK-05](../../../test/FT-6/test-cases/TC-STACK-05-TK-46-cors-header-for-frontend.md) The backend allows the local frontend origin
- [TC-STACK-06](../../../test/FT-6/test-cases/TC-STACK-06-TK-46-busy-host-port.md) A busy host port makes the start fail
- [TC-STACK-07](../../../test/FT-6/test-cases/TC-STACK-07-TK-46-non-root-containers.md) Both containers run as a non-root user
- [TC-STACK-09](../../../test/FT-6/test-cases/TC-STACK-09-TK-46-other-host-ports.md) The stack works on other host ports
- [TC-COMPOSE-05](../../../test/FT-6/test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) Config template holds public placeholders and is mounted read-only (related)
- [TC-COMPOSE-07](../../../test/FT-6/test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) The README has a complete Run locally section (related)
- [TC-STACK-08](../../../test/FT-6/test-cases/TC-STACK-08-TK-48-run-published-images.md) The stack runs from the published images without a local build (related)

## Definition of done

- [ ] `docker-compose.yml`, `.env.example` and the `.gitignore` rule merged through a PR
- [ ] No change under `backend/`, `frontend/` or `playwright/`
- [ ] Acceptance criteria checked
