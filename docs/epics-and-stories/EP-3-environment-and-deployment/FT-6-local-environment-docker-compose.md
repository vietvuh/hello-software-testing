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

## Candidate stories

- Compose file for frontend and backend with health check.
- `.env.example` and local `config.json`.
- Option to run published images.
- "Run locally" docs.

## Test focus

- Smoke checks above; health check gating start order (state: starting, healthy, failed).
- No secrets in committed files.

## Dependencies

- FT-1 and FT-2 (Dockerfiles), REQ-APP-08 health endpoint, FT-3 (Auth0 localhost URLs).
