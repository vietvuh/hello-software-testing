# Implementation Plan: Local environment with Docker Compose (FT-6)

## Overview

Add a root `docker-compose.yml`, a published-image override, `.env.example`, a config template under `docker/`, `.gitignore` entries and a "Run locally" README section. Nothing under `backend/`, `frontend/` or `playwright/` changes. The backend health check needs a probe sub-command in the backend binary, which is a separate backend task outside this spec. Tasks 1 to 4 use an interim form without a health check. Task 6 switches to the final form and is blocked until the backend probe exists.

## Tasks

- [x] 1. Create configuration files and ignore rules
  - [x] 1.1 Add `.env.example` at the repository root
    - Variables: `APP_NAME`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS=http://localhost:5173`, `LOG_LEVEL=info`, `FRONTEND_HOST_PORT=5173`, `BACKEND_HOST_PORT=8000`, `IMAGE_TAG=latest`, each with a comment and placeholder values only
    - _Requirements: 2.1, 2.2, 2.6, 6.1, 5.3, 8.1_
  - [x] 1.2 Add `docker/config.json.tmp`
    - Placeholders for `domain`, `clientId`, `audience`; `backendUrl` `http://localhost:8000`; `redirectUri` `http://localhost:5173/`; `scope` `openid profile email offline_access`
    - _Requirements: 3.2, 3.4, 8.1_
  - [x] 1.3 Update `.gitignore`
    - Add `docker/config.json`; keep the existing `.env` rule and confirm `.env.example` is not ignored
    - _Requirements: 2.3, 3.3, 8.2_

- [x] 2. Write the Compose file (interim form)
  - [x] 2.1 Add `docker-compose.yml` with services `frontend` and `backend`
    - Network `local`, builds from `./frontend` and `./backend`, `env_file: .env`, `environment.PORT: "8000"`, ports `${BACKEND_HOST_PORT:-8000}:8000` and `${FRONTEND_HOST_PORT:-5173}:5173`, read-only mount `./docker/config.json:/usr/share/nginx/html/config.json:ro`
    - INTERIM: no `healthcheck` block, and `frontend` uses `depends_on` condition `service_started` with a comment pointing to task 6.1
    - No Auth0 literal and no `user` override
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.4, 2.5, 3.1, 6.2, 6.3, 7.3, 8.3, 8.4_
  - [x] 2.2 Add `docker-compose.ghcr.yml`
    - Set `image: ghcr.io/vietvuh/hello-software-testing/be:${IMAGE_TAG:-latest}` and the `/fe` equivalent, and clear `build` with `!reset null` for both services
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 3. Checkpoint - Validate the Compose files
  - Run `cp .env.example .env` and `cp docker/config.json.tmp docker/config.json` with scratch values, then `docker compose config` and `docker compose -f docker-compose.yml -f docker-compose.ghcr.yml config`; the merged output has no `build` key and the image tags default to `latest`
  - Ensure all checks pass, ask the user if questions arise.
  - _Requirements: 1.1, 5.2, 5.4_

- [x] 4. Write the "Run locally" documentation
  - [x] 4.1 Add the "Run locally" section to the root `README.md`
    - Prerequisites (Docker with Compose v2.24.4 or later, Auth0 SPA application and API from FT-3), `cp .env.example .env`, `cp docker/config.json.tmp docker/config.json`, edit both, `docker compose up --build`
    - URLs `http://localhost:5173/` and `http://localhost:8000/backend/v0/health`, and `docker compose down`
    - Published-image command `docker compose -f docker-compose.yml -f docker-compose.ghcr.yml up` and `IMAGE_TAG`
    - Port variables, and the values to update on a port change: `CORS_ALLOWED_ORIGINS`, `backendUrl`, `redirectUri`, Auth0 callback, logout and web origin lists
    - Troubleshooting: missing `docker/config.json` makes Docker create a directory, `/config.json` returns `404` and the app shows "Configuration error"; fix by `docker compose down`, removing the directory, running `cp`, and starting again
    - _Requirements: 3.5, 3.7, 5.5, 6.4, 9.1, 9.2, 9.3, 9.4, 9.5, 10.4_
  - [x] 4.2 Update the layout tables in `README.md` and `AGENTS.md`
    - List `docker-compose.yml`, `docker-compose.ghcr.yml`, `.env.example` and the `docker/` folder with `config.json.tmp`
    - _Requirements: 9.6, 10.2_

- [ ] 5. Verify the stack with Docker Compose (interim form)
  - [x] 5.1 Verify the happy path
    - `docker compose up --build -d`; `curl` `http://localhost:5173/` and `http://localhost:8000/backend/v0/health` return `200`; `curl http://localhost:5173/config.json` is byte-identical to `docker/config.json` (`cmp`); `curl -H "Origin: http://localhost:5173" http://localhost:8000/backend/v0/hello` returns `Access-Control-Allow-Origin: http://localhost:5173`; editing `docker/config.json` changes the next response without a rebuild; `docker compose down`
    - _Requirements: 1.5, 1.6, 3.6, 3.8, 7.1, 7.2_
  - [-] 5.2 Verify the negative cases
    - No `.env`: `docker compose up` fails with the missing file error. Empty `AUTH0_DOMAIN`: backend exits with its configuration error. Occupied host port: Docker reports the bind error. Missing `docker/config.json`: the directory symptom matches the README text (remove the created directory afterwards)
    - _Requirements: 2.7, 2.8, 3.7, 6.6_
  - [~] 5.3 Verify the port change and the published override
    - Set `FRONTEND_HOST_PORT=5174` and `BACKEND_HOST_PORT=8001` with matching `CORS_ALLOWED_ORIGINS`, `backendUrl` and `redirectUri`; both URLs answer `200`. Then start with the override and confirm `docker compose ps` shows the `ghcr.io` images with no local build (requires a published `latest` image)
    - _Requirements: 5.2, 6.2, 6.5_
  - [~] 5.4 Verify that no secrets are committed
    - `git check-ignore .env docker/config.json` lists both; `git grep` over `docker-compose.yml`, `docker-compose.ghcr.yml`, `.env.example` and `docker/config.json.tmp` finds no real tenant domain, client id or token
    - _Requirements: 8.1, 8.2, 8.3_

- [ ] 6. BLOCKED: Switch to the final health check form
  - Blocked until the separate backend task that adds the probe sub-command (for example `/backend -healthcheck`) is merged and a backend image containing it is built. Do not start before that. Raise the backend task first (AGENTS.md "Scope of work"); this spec does not edit `backend/`.
  - [~] 6.1 Add the health check and change the start order
    - In `docker-compose.yml`, add to `backend` the `healthcheck` with `test: ["CMD", "/backend", "-healthcheck"]` (confirm the binary path and flag with the backend task), `interval: 10s`, `timeout: 3s`, `retries: 5`, `start_period: 5s`; change the `frontend` `depends_on.backend.condition` to `service_healthy`; remove the interim comment
    - Update the README troubleshooting with the `unhealthy` case if needed
    - _Requirements: 4.1, 4.2, 4.3, 4.8_
  - [~] 6.2 Verify health and start order
    - `docker compose ps` shows `backend` as `healthy`; the frontend container starts only after the backend is healthy (compare `docker inspect` start times); with an empty `AUTH0_DOMAIN` the frontend never starts and `docker compose up` exits non-zero and reports the backend as unhealthy
    - _Requirements: 4.4, 4.5, 4.6, 4.7, 2.8_

- [x] 7. Update the backlog and test documentation
  - [x] 7.1 Update the FT-6 feature file, its tasks and stories
    - Add Given/When/Then scenarios for each requirement, and a task for the backend probe dependency (separate backend task, marked as blocking task 6)
    - Files under `docs/epics-and-stories/EP-3-environment-and-deployment/`
    - _Requirements: 10.1_
  - [x] 7.2 Add FT-6 test design and cases
    - `docs/test/FT-6/test-design.md` with a table of contents, and one file per case in `docs/test/FT-6/test-cases/` named `TC-<AREA>-<nn>-<TK or ST id>-<name>.md`; mark health check cases `Blocked` on the backend probe; add one row per case in `playwright/test-cases/README.md` (documentation row only, no Playwright code)
    - _Requirements: 10.1, 10.3_

- [~] 8. Final checkpoint - Verify scope and state
  - Confirm `git status` shows no change under `backend/`, `frontend/` or `playwright/` except the `playwright/test-cases/` rows, and that tasks 6 and 6.x are the only open items if the backend probe is not yet available
  - Ensure all checks pass, ask the user if questions arise.
  - _Requirements: 10.2, 10.4_

## Notes

- Tasks 6.1 and 6.2 depend on a backend task outside this spec. Until it is merged, Requirements 4.1 to 4.8 are unmet and the interim `service_started` order applies.
- No task is marked optional because the design has no property-based tests and the verification tasks are the acceptance checks.
- The design has no Correctness Properties section because the feature is container configuration and documentation.
- The `docker compose` verification tasks (5.x, 6.2) need Docker and valid or scratch Auth0 values; use scratch values for checks that do not call Auth0.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3"] },
    { "id": 3, "tasks": ["4.1", "7.1"] },
    { "id": 4, "tasks": ["4.2", "5.1", "7.2"] },
    { "id": 5, "tasks": ["5.2"] },
    { "id": 6, "tasks": ["5.3"] },
    { "id": 7, "tasks": ["5.4"] },
    { "id": 8, "tasks": ["6.1"] },
    { "id": 9, "tasks": ["6.2"] },
    { "id": 10, "tasks": ["8"] }
  ]
}
```
