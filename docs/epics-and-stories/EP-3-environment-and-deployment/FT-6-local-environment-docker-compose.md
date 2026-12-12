# FT-6 Local environment with Docker Compose

| Field | Value |
| --- | --- |
| Issue | [#14](https://github.com/vietvuh/hello-software-testing/issues/14) |
| Epic | EP-3 |
| Status | Draft |
| Requirements | REQ-DEL-05, 11 ([docs/requirements](../../requirements/README.md)) |
| Area | platform |

## Description

A `docker-compose.yml` at the repo root starts the frontend and backend together on a
developer's machine, configured for local use.

## Scope

1. `docker-compose.yml` with services `frontend` (host port 5173) and `backend` (host port
   8000), on a shared network.
2. Images built from `frontend/` and `backend/` by default; an override (e.g.
   `docker-compose.ghcr.yml` or an env var) to run the published
   `ghcr.io/vietvuh/hello-software-testing/fe` and `/be` images instead.
3. Backend configuration from an untracked `.env` (`APP_NAME`, `AUTH0_DOMAIN`,
   `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS`), with a committed `.env.example`.
4. Frontend `config.json` for local use mounted over `/config.json` (backend URL
   `http://localhost:8000`, Auth0 SPA settings).
5. Backend health check in Compose using `GET /backend/v0/health`; frontend starts after
   the backend is healthy.
6. Short "Run locally" section in the root README.

Out of scope: non-local environments, TLS, reverse proxy.

## Feature acceptance criteria

```gherkin
Scenario: Start the app locally
  Given Docker is installed and .env is created from .env.example
  When I run "docker compose up --build" at the repo root
  Then the frontend answers on http://localhost:5173
  And GET http://localhost:8000/backend/v0/health returns 200

Scenario: Frontend talks to the local backend
  Given the stack is running
  When I open http://localhost:5173/
  Then the landing page shows the welcome message from the local backend

Scenario: Run the published images
  Given the ghcr.io images exist
  When I start the stack with the published-images option
  Then the same checks pass without building locally

Scenario: Ports can be changed
  Given port 5173 or 8000 is busy
  When I set the documented port variables
  Then the stack starts on the new ports
```

## Detailed acceptance criteria

One scenario per acceptance criterion of
[.kiro/specs/ft-6-local-environment-docker-compose/requirements.md](../../../.kiro/specs/ft-6-local-environment-docker-compose/requirements.md).
The number in brackets is the criterion (requirement.criterion). Each scenario is
implemented by the task named in the heading comment.

### R1 Compose file with two services (TK-46)

```gherkin
Scenario: [1.1] Two services only
  When I run "docker compose config --services"
  Then the output lists exactly "frontend" and "backend"

Scenario: [1.2] Shared network
  When I run "docker compose config"
  Then both services are attached to the same network

Scenario: [1.3] Published ports
  Given default port variables
  When I run "docker compose config"
  Then frontend publishes container port 5173 and backend publishes container port 8000

Scenario: [1.4] Build and start
  Given .env and docker/config.json exist
  When I run "docker compose up --build" at the repo root
  Then the frontend image is built from frontend/ and the backend image from backend/
  And both services start

Scenario: [1.5] Frontend answers
  Given the stack is up
  When I request GET http://localhost:5173/
  Then the status is 200

Scenario: [1.6] Backend answers
  Given the stack is up
  When I request GET http://localhost:8000/backend/v0/health
  Then the status is 200
```

### R2 Backend configuration from .env (TK-46)

```gherkin
Scenario: [2.1] .env.example lists the variables
  Then .env.example documents APP_NAME, AUTH0_DOMAIN, AUTH0_AUDIENCE, CORS_ALLOWED_ORIGINS
  And both port variables, each with a comment and a placeholder or default value

Scenario: [2.2] .env.example holds no real value
  Then .env.example contains no real tenant domain, client id, token or password

Scenario: [2.3] .env is not committed
  When I run "git check-ignore .env"
  Then the command lists .env

Scenario: [2.4] Variables reach the backend
  Given .env sets APP_NAME to "Demo"
  When the stack is up and I request GET /backend/v0/hello
  Then the message is "Welcome to Demo"

Scenario: [2.5] Container port stays fixed
  Given BACKEND_HOST_PORT is 8001
  When I run "docker compose config"
  Then the backend PORT environment variable is "8000"

Scenario: [2.6] Default CORS origin
  Then .env.example sets CORS_ALLOWED_ORIGINS to http://localhost:5173

Scenario: [2.7] Missing .env
  Given no .env file exists
  When I run "docker compose up"
  Then Compose fails and reports the missing file

Scenario: [2.8] Empty Auth0 value
  Given AUTH0_DOMAIN is empty in .env
  When I run "docker compose up"
  Then the backend stops with its configuration error
  And the frontend service is not started
```

### R3 Local frontend config.json (TK-47)

```gherkin
Scenario: [3.1] Read-only mount
  When I run "docker compose config"
  Then docker/config.json is bind-mounted read-only at /usr/share/nginx/html/config.json

Scenario: [3.2] Template placeholders
  Then docker/config.json.tmp has placeholder Auth0 values
  And backendUrl is http://localhost:8000 and redirectUri is http://localhost:5173/

Scenario: [3.3] Local config is not committed
  When I run "git check-ignore docker/config.json"
  Then the command lists docker/config.json

Scenario: [3.4] Public values only
  Then docker/config.json.tmp has only backendUrl, domain, clientId, audience, redirectUri and scope
  And no secret

Scenario: [3.5] One command creates the local config
  When I run "cp docker/config.json.tmp docker/config.json"
  Then docker/config.json exists and the README names this command

Scenario: [3.6] Config served unchanged
  Given the stack is up with a valid docker/config.json
  When I request GET http://localhost:5173/config.json
  Then the status is 200 and the body is byte-identical to docker/config.json

Scenario: [3.7] Missing local config
  Given docker/config.json does not exist
  When I run "docker compose up"
  Then either Compose fails, or the Run locally section names the symptom (directory created, /config.json 404)

Scenario: [3.8] Edit without rebuild
  Given the stack is up
  When I edit docker/config.json
  Then the next GET /config.json returns the new content without a rebuild
```

### R4 Backend health check and start order (TK-50, TK-51)

```gherkin
Scenario: [4.1] Health check definition
  When I run "docker compose config"
  Then the backend healthcheck calls GET /backend/v0/health on port 8000 and 200 means healthy

Scenario: [4.2] Explicit timing
  Then the healthcheck sets interval, timeout, retries and start_period

Scenario: [4.3] Start order declared
  Then frontend depends_on backend with condition service_healthy

Scenario: [4.4] No frontend while starting
  Given the backend is in state "starting"
  Then the frontend container is not started

Scenario: [4.5] Frontend starts when healthy
  When the backend becomes healthy
  Then the frontend container starts

Scenario: [4.6] Unhealthy backend
  Given the backend never becomes healthy
  When I run "docker compose up"
  Then it exits non-zero and reports the backend as unhealthy

Scenario: [4.7] Healthy status visible
  Given the stack is up
  When I run "docker compose ps"
  Then backend shows "healthy"

Scenario: [4.8] Works with the distroless image
  Given the backend image built by backend/Dockerfile
  When the health check runs
  Then it succeeds without a shell or HTTP client in the image (needs TK-50)
```

### R5 Run the published images (TK-48)

```gherkin
Scenario: [5.1] Override names the published images
  When I run "docker compose -f docker-compose.yml -f docker-compose.ghcr.yml config"
  Then frontend uses ghcr.io/vietvuh/hello-software-testing/fe
  And backend uses ghcr.io/vietvuh/hello-software-testing/be

Scenario: [5.2] No local build
  When I run "docker compose -f docker-compose.yml -f docker-compose.ghcr.yml up"
  Then both services start from the published images and nothing is built

Scenario: [5.3] Tag from .env
  Given IMAGE_TAG is unset
  Then the merged config uses tag "latest"
  When IMAGE_TAG is a commit SHA
  Then the merged config uses that tag

Scenario: [5.4] Same configuration with the override
  When I merge the override
  Then env_file, the config mount, the health check, start order and port variables are unchanged

Scenario: [5.5] Documented command
  Then the Run locally section shows the command of scenario 5.2
```

### R6 Configurable host ports (TK-46, TK-49)

```gherkin
Scenario: [6.1] Port variables documented
  Then .env.example documents the frontend host port (default 5173) and the backend host port (default 8000)

Scenario: [6.2] Variable sets the host port
  Given FRONTEND_HOST_PORT is 5174
  When I run "docker compose config"
  Then frontend publishes host port 5174 and container port 5173

Scenario: [6.3] Defaults apply
  Given no port variable is set
  Then the host ports are 5173 and 8000

Scenario: [6.4] Documentation of the follow-up changes
  Then the Run locally section lists CORS_ALLOWED_ORIGINS, backendUrl, redirectUri and the Auth0 callback, logout and web origin lists

Scenario: [6.5] Stack on other ports
  Given ports 5174 and 8001 and the values of 6.4 updated
  When the stack is up
  Then http://localhost:5174/ answers
  And GET http://localhost:8001/backend/v0/health returns 200

Scenario: [6.6] Busy port
  Given the host port is in use
  When I run "docker compose up"
  Then it fails with the Docker error for that port
```

### R7 Frontend talks to the local backend (TK-46, TK-47)

```gherkin
Scenario: [7.1] Welcome message shown
  Given the stack is up with default ports and a valid docker/config.json
  When I open http://localhost:5173/
  Then the page shows the message from GET http://localhost:8000/backend/v0/hello

Scenario: [7.2] CORS header
  When I request the backend with "Origin: http://localhost:5173"
  Then the response has "Access-Control-Allow-Origin: http://localhost:5173"

Scenario: [7.3] Browser-facing backend URL
  Then backendUrl is the host-published backend URL, not a container name
```

### R8 No secrets in committed files (TK-46, TK-47, TK-48)

```gherkin
Scenario: [8.1] Placeholders only
  Then docker-compose.yml, docker-compose.ghcr.yml, .env.example and docker/config.json.tmp contain placeholder values only

Scenario: [8.2] Ignore rules
  When I run "git check-ignore .env docker/config.json"
  Then both are listed

Scenario: [8.3] No literal Auth0 values in the Compose file
  Then docker-compose.yml has no Auth0 domain, client id, audience or token literal

Scenario: [8.4] Non-root users
  When the stack is up
  Then both containers run as the non-root user defined in their images
```

### R9 Run locally documentation (TK-49)

```gherkin
Scenario: [9.1] Section exists
  Then the root README.md has a "Run locally" section

Scenario: [9.2] Prerequisites and steps
  Then it lists Docker with Compose v2, the Auth0 SPA application and API from FT-3
  And the steps to create .env and docker/config.json and the command "docker compose up --build"

Scenario: [9.3] URLs and stop
  Then it lists http://localhost:5173/, http://localhost:8000/backend/v0/health and the stop command

Scenario: [9.4] Override, ports
  Then it documents the published-images command, the port variables and the values to update on a port change

Scenario: [9.5] Missing config symptom
  Then it describes the missing docker/config.json symptom ("/config.json" 404, "Configuration error") and its fix

Scenario: [9.6] Layout table
  Then the repository layout table in README.md lists the new root files
```

### R10 Traceability and scope (TK-46 to TK-51)

```gherkin
Scenario: [10.1] Scenarios traceable
  Then every criterion above appears as a scenario in this feature or in a task of this feature

Scenario: [10.2] Service scope kept
  When I list the files changed by the FT-6 pull requests (except TK-50)
  Then none is under backend/, frontend/ or playwright/

Scenario: [10.3] Cases mapped
  Then each case in docs/test/FT-6/test-cases/ has a row in playwright/test-cases/

Scenario: [10.4] Docs follow the files
  When the Compose file, .env.example, docker/config.json.tmp or the override changes
  Then the same pull request updates the Run locally section
```

## Tasks

Purely technical feature, so it breaks down directly into tasks (no user stories). TK-50 is
a **backend** task: it is done inside `backend/` in its own pull request and **blocks
TK-51** (spec task 6).

| ID | Task | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-46](FT-6-tasks/TK-46-compose-file-and-env.md) | Compose file, `.env.example` and host ports | FT-1, FT-2 | M | Draft | [#72](https://github.com/vietvuh/hello-software-testing/issues/72) |
| [TK-47](FT-6-tasks/TK-47-local-frontend-config.md) | Local frontend `config.json` and template | TK-46 | S | Draft | [#73](https://github.com/vietvuh/hello-software-testing/issues/73) |
| [TK-48](FT-6-tasks/TK-48-published-images-override.md) | Override to run the published images | TK-46 | S | Draft | [#74](https://github.com/vietvuh/hello-software-testing/issues/74) |
| [TK-49](FT-6-tasks/TK-49-run-locally-docs.md) | "Run locally" documentation | TK-46, TK-47, TK-48 | S | Draft | [#75](https://github.com/vietvuh/hello-software-testing/issues/75) |
| [TK-50](FT-6-tasks/TK-50-backend-health-probe.md) | Backend health probe sub-command (backend task, blocks TK-51) | TK-5, TK-7 | S | Draft | [#76](https://github.com/vietvuh/hello-software-testing/issues/76) |
| [TK-51](FT-6-tasks/TK-51-compose-health-check-and-start-order.md) | Compose health check and start order | TK-46, TK-50 | S | Draft (blocked by TK-50) | [#77](https://github.com/vietvuh/hello-software-testing/issues/77) |

Suggested order: TK-46 → TK-47, TK-48 → TK-49. TK-50 in parallel, then TK-51.

## Test focus

- Smoke checks above; health check gating start order (state: starting, healthy, failed).
- No secrets in committed files.

## Dependencies

- FT-1 and FT-2 (Dockerfiles), REQ-APP-08 health endpoint, FT-3 (Auth0 localhost URLs).
