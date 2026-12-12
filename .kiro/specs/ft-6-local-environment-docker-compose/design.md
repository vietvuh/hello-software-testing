# Design Document

## Overview

FT-6 adds a root `docker-compose.yml` that starts the frontend and the backend images together for local use. The change is configuration and documentation only. No file under `backend/`, `frontend/` or `playwright/` changes.

Decisions that shape the design:

| Decision | Choice | Reason |
| --- | --- | --- |
| Container ports | Fixed: backend 8000, frontend 5173. Only host ports vary through variables. | `PORT` and the nginx listen port stay as built into the images. |
| Backend settings | Root `.env` (untracked), copied from `.env.example`, read through `env_file`. | Requirement 2. Keeps Auth0 values out of git. |
| Frontend settings | Untracked `docker/config.json`, copied with `cp` from the committed `docker/config.json.tmp`, bind-mounted read-only. | Requirement 3, OQ-1. Edits apply without a rebuild. |
| Published images | Override file `docker-compose.ghcr.yml` that swaps `build` for `image`. | Requirement 5. |
| Health check | A probe sub-command in the backend binary, added by a separate backend task. | OQ-2. The distroless image has no shell, `curl` or `wget`. |

Research summary (no external sources needed): Compose `depends_on` with `condition: service_healthy` waits for the dependency health check. `docker compose up` exits non-zero when a dependency becomes unhealthy. A missing `env_file` path is a Compose error. A missing bind-mount source path is created as a directory by Docker, which is why the README tells the developer to copy first. The merge of two `-f` files replaces scalar keys and merges maps. A `build` key in the base file stays set when the override adds `image`, so the override must clear it with `build: !reset null` (Compose v2.24.4 or later).

## Architecture

```mermaid
flowchart LR
    Dev[Developer browser] -->|http://localhost:FRONTEND_HOST_PORT| FE[frontend :5173 nginx]
    Dev -->|http://localhost:BACKEND_HOST_PORT/backend/v0| BE[backend :8000 Go]
    FE -. bind mount ro .-> CFG[docker/config.json]
    ENV[.env] -->|env_file| BE
    BE -->|healthcheck probe| BE
    FE -->|depends_on service_healthy| BE
    Dev --> Auth0[Auth0 tenant]
```

Both services join one network, `local`. The browser calls the backend through the host-published port (Requirement 7.3), so the nginx container never calls the backend and the network exists for isolation and naming only.

Start order: `backend` starts, runs its health check, and `frontend` starts after the backend reports `healthy`.

## Components and Interfaces

### Files

| Path | Tracked | Purpose |
| --- | --- | --- |
| `docker-compose.yml` | yes | Two services, network, health check, mounts, ports |
| `docker-compose.ghcr.yml` | yes | Published_Override: images instead of builds |
| `.env.example` | yes | Placeholder values for the backend, ports and image tag |
| `.env` | no | Developer copy of `.env.example` (already excluded by the existing `.env` rule in `.gitignore`) |
| `docker/config.json.tmp` | yes | Config_Template with placeholders |
| `docker/config.json` | no | Local_Config, mounted into the frontend; new `.gitignore` entry |
| `README.md` | yes | "Run locally" section and layout table rows |

The new top-level folder `docker/` must be added to the layout tables of `AGENTS.md` and `README.md` (AGENTS.md: "Do not create new top-level folders without updating this file and the README").

### `docker-compose.yml`

```yaml
name: hello-software-testing

services:
  backend:
    build:
      context: ./backend
    env_file: .env
    environment:
      PORT: "8000"
    ports:
      - "${BACKEND_HOST_PORT:-8000}:8000"
    networks: [local]
    healthcheck:
      # Depends on the backend probe task (see "Health check dependency").
      test: ["CMD", "/backend", "-healthcheck"]
      interval: 10s
      timeout: 3s
      retries: 5
      start_period: 5s

  frontend:
    build:
      context: ./frontend
    ports:
      - "${FRONTEND_HOST_PORT:-5173}:5173"
    volumes:
      - ./docker/config.json:/usr/share/nginx/html/config.json:ro
    networks: [local]
    depends_on:
      backend:
        condition: service_healthy

networks:
  local: {}
```

Notes:

- `env_file: .env` makes Compose fail with "env file not found" when `.env` is missing (Requirement 2.7). It passes every variable in `.env` to the backend, including the port and tag variables, which the backend ignores.
- `environment.PORT` overrides any `PORT` in `.env` (Requirement 2.5). `environment` wins over `env_file`.
- Host ports use `${VAR:-default}` so unset variables give 5173 and 8000 (Requirement 6.3).
- The Dockerfiles define the non-root users, so the Compose file sets no `user` (Requirement 8.4).
- No Auth0 value is a literal in the Compose file (Requirement 8.3).
- If `AUTH0_DOMAIN` or `AUTH0_AUDIENCE` is empty, the backend exits with its configuration error, never becomes healthy, and `depends_on` keeps the frontend stopped (Requirement 2.8).
- The healthcheck `test` command uses the backend binary path from `backend/Dockerfile`. The path `/backend` is the expected value and the probe task confirms it.

### `docker-compose.ghcr.yml`

```yaml
services:
  backend:
    image: ghcr.io/vietvuh/hello-software-testing/be:${IMAGE_TAG:-latest}
    build: !reset null
  frontend:
    image: ghcr.io/vietvuh/hello-software-testing/fe:${IMAGE_TAG:-latest}
    build: !reset null
```

Run with `docker compose -f docker-compose.yml -f docker-compose.ghcr.yml up`. The override changes only the image source, so env file, mount, health check, order and ports stay identical (Requirement 5.4). `!reset` needs Compose v2.24.4 or later; the README prerequisite states this version. Alternative considered: `--pull always` with both `build` and `image` set. Rejected because it still builds when the image is missing and hides the difference between the two modes.

### `.env.example`

```dotenv
# Copy to .env: cp .env.example .env   (.env is not committed)

# Backend
APP_NAME=Hello Software Testing
AUTH0_DOMAIN=your-tenant.eu.auth0.com
AUTH0_AUDIENCE=https://hello-software-testing/api
# Must equal the frontend origin, including the host port
CORS_ALLOWED_ORIGINS=http://localhost:5173
# Optional: debug, info, warn, error
LOG_LEVEL=info

# Host ports (container ports are fixed)
FRONTEND_HOST_PORT=5173
BACKEND_HOST_PORT=8000

# Image tag used by docker-compose.ghcr.yml: latest or a commit SHA
IMAGE_TAG=latest
```

The placeholder tenant and audience are not real. The backend rejects them at runtime only through failed token checks, which is acceptable for a template.

### `docker/config.json.tmp`

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "your-tenant.eu.auth0.com",
      "clientId": "your-spa-client-id",
      "audience": "https://hello-software-testing/api",
      "redirectUri": "http://localhost:5173/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

The shape matches `.kiro/steering/design.md` ("`config.json`"). The extension `.tmp` keeps the template from being read as a live config. Developer step: `cp docker/config.json.tmp docker/config.json`, then edit the Auth0 values. `.gitignore` gets the line `docker/config.json`.

Alternative considered: generate `config.json` from `.env` with a script or an nginx entrypoint template. Rejected for this small example: it adds code and a second source of truth (OQ-1, OQ-3).

### Health check dependency

The backend image has no shell and no HTTP client, so a Compose `CMD` or `CMD-SHELL` probe has nothing to run (OQ-2). The accepted approach is a probe sub-command in the backend binary, for example `/backend -healthcheck`, which requests `http://127.0.0.1:$PORT/backend/v0/health` and exits `0` on status `200`, otherwise non-zero. It is a **separate backend task** outside this spec (AGENTS.md "Scope of work": a service change is raised as its own task).

How Compose uses it: the Compose `healthcheck.test` runs the binary with the sub-command, and Docker marks the container `healthy` on exit code `0`. Timings are `interval 10s`, `timeout 3s`, `retries 5`, `start_period 5s`, which give the backend 5 s grace plus up to 50 s of failing probes before it is `unhealthy`.

Interim approach until the backend task is done: the Compose file ships without a `healthcheck` block and the frontend uses `depends_on` condition `service_started`. A single, clearly marked task then switches to the final form (add the `healthcheck`, change the condition to `service_healthy`). The interim form is functional but does not satisfy Requirements 4.1 to 4.8. The tasks mark those items as blocked on the backend probe.

### README "Run locally"

Sections: prerequisites (Docker with Compose v2.24.4 or later, Auth0 SPA application and API from FT-3), steps (`cp .env.example .env`, `cp docker/config.json.tmp docker/config.json`, edit both, `docker compose up --build`), URLs and stop command (`docker compose down`), published images command, host port table with the values to update on a port change (`CORS_ALLOWED_ORIGINS`, `backendUrl`, `redirectUri`, Auth0 allowed lists), and troubleshooting. The troubleshooting entry for a missing `docker/config.json` states that Docker then creates a directory of that name, `/config.json` returns `404` and the app shows "Configuration error"; the fix is `docker compose down`, delete the `docker/config.json` directory, run `cp`, and start again.

## Data Models

There is no application data model. The configuration surfaces are:

| Surface | Keys |
| --- | --- |
| `.env` | `APP_NAME`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS`, `LOG_LEVEL`, `FRONTEND_HOST_PORT`, `BACKEND_HOST_PORT`, `IMAGE_TAG` |
| `docker/config.json` | `backendUrl`, `idp.auth0.{domain, clientId, audience, redirectUri, scope}` |

## Error Handling

| Situation | Behaviour |
| --- | --- |
| `.env` missing | `docker compose up` fails with the missing env file error (2.7) |
| `docker/config.json` missing | Docker creates a directory, `/config.json` is `404`, app shows "Configuration error"; README documents symptom and fix (3.7) |
| `AUTH0_DOMAIN` or `AUTH0_AUDIENCE` empty | Backend exits with its config error, frontend never starts (2.8) |
| Backend unhealthy before first healthy | `docker compose up` exits non-zero (4.6, after the probe task) |
| Host port in use | Docker reports the bind error (6.6) |
| Port changed without updating CORS and `config.json` | Browser blocks the call; README lists the values to update (6.4) |
| Compose older than v2.24.4 | `!reset` in the override is rejected; README states the minimum version |

## Testing Strategy

Property-based testing does not apply. The feature is container configuration and documentation with no function that has varying inputs, so the Correctness Properties section is omitted. Verification uses smoke checks with `docker compose` and `curl`:

- `docker compose config` renders both the base file and the merged override without errors, and the merged output has no `build` key.
- `docker compose up --build -d`, then `docker compose ps` shows both services running, and `curl` gets `200` from `/` and `/backend/v0/health` and a body byte-identical to `docker/config.json` from `/config.json`.
- A CORS check: `curl -H "Origin: http://localhost:5173"` against `/backend/v0/hello` returns `Access-Control-Allow-Origin: http://localhost:5173`.
- Negative checks: no `.env`, no `docker/config.json`, an empty `AUTH0_DOMAIN`, and an occupied host port.
- Port change: `5174` and `8001` with matching values.
- A secrets check: `git grep` over the committed new files for tenant values, and `git check-ignore` for `.env` and `docker/config.json`.

Functional test cases for these behaviours go in `docs/test/FT-6/` per `.kiro/steering/testing.md`, with rows in `playwright/test-cases/`. Health check checks (Requirements 4.1 to 4.8) are blocked until the backend probe exists.
