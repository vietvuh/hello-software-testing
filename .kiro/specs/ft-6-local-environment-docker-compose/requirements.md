# Requirements Document

## Introduction

This spec covers FT-6 "Local environment with Docker Compose" (EP-3; requirements REQ-DEL-05 and REQ-DEL-11; issue #14). It adds a `docker-compose.yml` at the repository root that starts the frontend and backend together on a developer's machine, configured for local use.

Source: `docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md`. Dependencies: FT-1 (backend Dockerfile), FT-2 (frontend Dockerfile and nginx), the health endpoint (REQ-APP-08) and FT-3 (Auth0 localhost URLs).

Facts about the existing images that shape these requirements:

- The Frontend_Image listens on port 5173 as a non-root user and contains no `config.json`. A file must be mounted at `/usr/share/nginx/html/config.json`. Without a mount, `GET /config.json` returns `404` and the app shows its configuration error screen. If the host path of a bind mount does not exist, Docker creates a directory there, and nginx also answers `404`.
- The Backend_Image is distroless (`gcr.io/distroless/static:nonroot`), listens on 8000 and has no shell, `curl` or `wget`. The backend reads `PORT`, `APP_NAME`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS` and `LOG_LEVEL` from the environment. `backend/.env` is excluded from the backend build context.
- Published images are `ghcr.io/vietvuh/hello-software-testing/be` and `/fe`, tagged with the commit SHA and `latest`.

In scope: root `docker-compose.yml`, an override file for published images, a root `.env.example`, a local frontend `config.json` that is mounted and never committed with real values, the backend health check, host port variables, and a "Run locally" section in the root `README.md`.

Out of scope: non-local environments, TLS, reverse proxy, changes to `backend/` or `frontend/` source, the Playwright and k6 workflows, and creating the Auth0 tenant (FT-3). The risk that the distroless backend image cannot run a shell-based probe is recorded under Open questions.

## Glossary

- **Compose_Stack**: The set of services defined by the root `docker-compose.yml`, started with `docker compose up`.
- **Frontend_Service**: The Compose service named `frontend`.
- **Backend_Service**: The Compose service named `backend`.
- **Frontend_Image**: The Docker image of the frontend, built from `frontend/` or pulled from `ghcr.io/vietvuh/hello-software-testing/fe`.
- **Backend_Image**: The Docker image of the backend, built from `backend/` or pulled from `ghcr.io/vietvuh/hello-software-testing/be`.
- **Local_Network**: The Compose network shared by the Frontend_Service and the Backend_Service.
- **Env_File**: The untracked `.env` file at the repository root, created by copying `.env.example`.
- **Env_Example**: The committed `.env.example` file at the repository root, holding placeholder values only.
- **Local_Config**: The untracked `config.json` for local use, mounted into the Frontend_Service at `/usr/share/nginx/html/config.json`.
- **Config_Template**: The committed file with placeholder values from which the Local_Config is created.
- **Published_Override**: The committed Compose override file (`docker-compose.ghcr.yml`) that replaces local builds with the published images.
- **Health_Check**: The Compose `healthcheck` of the Backend_Service that calls `GET /backend/v0/health`.
- **Port_Variables**: The Env_File variables that set the host ports of the Frontend_Service and the Backend_Service.
- **Run_Locally_Section**: The "Run locally" section of the root `README.md`.
- **Developer**: A person running the Compose_Stack on their own machine.

## Requirements

### Requirement 1: Compose file with two services on a shared network

**User Story:** As a developer, I want one Compose file that starts the frontend and the backend, so that I can run the whole app with a single command.

#### Acceptance Criteria

1. THE Compose_Stack SHALL define exactly two services, named `frontend` and `backend`.
2. THE Compose_Stack SHALL attach the Frontend_Service and the Backend_Service to the same Local_Network.
3. THE Compose_Stack SHALL publish container port 5173 of the Frontend_Service and container port 8000 of the Backend_Service on the Developer's machine.
4. WHEN a Developer runs `docker compose up --build` at the repository root with an Env_File and a Local_Config present, THE Compose_Stack SHALL build the Frontend_Image from `frontend/` and the Backend_Image from `backend/` and start both services.
5. WHEN the Compose_Stack is up, THE Frontend_Service SHALL answer `GET http://localhost:5173/` with status `200`.
6. WHEN the Compose_Stack is up, THE Backend_Service SHALL answer `GET http://localhost:8000/backend/v0/health` with status `200`.

### Requirement 2: Backend configuration from the Env_File

**User Story:** As a developer, I want backend settings in an untracked `.env` created from a committed example, so that I can set my Auth0 values without committing them.

#### Acceptance Criteria

1. THE repository SHALL contain a committed Env_Example at the repository root with the variables `APP_NAME`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` and `CORS_ALLOWED_ORIGINS`, and the Port_Variables, each with a placeholder or default value and a comment.
2. THE Env_Example SHALL contain no real tenant domain, client id, token or password.
3. THE repository SHALL exclude the Env_File from version control.
4. WHEN the Backend_Service starts, THE Compose_Stack SHALL pass `APP_NAME`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` and `CORS_ALLOWED_ORIGINS` from the Env_File to the Backend_Service as environment variables.
5. THE Compose_Stack SHALL set the `PORT` environment variable of the Backend_Service to `8000`, so that the container port stays fixed whatever the Developer changes in the Env_File.
6. THE Env_Example SHALL set `CORS_ALLOWED_ORIGINS` to `http://localhost:5173` as its default value.
7. IF the Env_File does not exist, THEN THE Compose_Stack SHALL fail to start and Docker Compose SHALL report the missing file, so that the Developer is told to copy the Env_Example.
8. IF `AUTH0_DOMAIN` or `AUTH0_AUDIENCE` is empty in the Env_File, THEN THE Backend_Service SHALL stop with the configuration error it already reports, and the Compose_Stack SHALL NOT start the Frontend_Service.

### Requirement 3: Local frontend config.json

**User Story:** As a developer, I want the frontend to read a local `config.json` that points at my local backend, so that the landing page talks to the local backend without rebuilding the image.

#### Acceptance Criteria

1. THE Compose_Stack SHALL mount the Local_Config over `/usr/share/nginx/html/config.json` of the Frontend_Service as a read-only bind mount.
2. THE repository SHALL contain a committed Config_Template whose values are placeholders, with `backendUrl` set to `http://localhost:8000` and `idp.auth0.redirectUri` set to `http://localhost:5173/`.
3. THE repository SHALL exclude the Local_Config from version control.
4. THE Local_Config SHALL contain public values only: `backendUrl`, `domain`, `clientId`, `audience`, `redirectUri` and `scope`, and no secret.
5. WHEN a Developer follows the Run_Locally_Section, THE Developer SHALL be able to create the Local_Config from the Config_Template with one documented command.
6. WHEN the Local_Config exists with valid content, THE Frontend_Service SHALL answer `GET http://localhost:5173/config.json` with status `200` and a body byte-identical to the Local_Config.
7. IF the Local_Config does not exist on the host, THEN THE Developer's `docker compose up` SHALL fail or the Run_Locally_Section SHALL name this case, so that Docker does not silently create a directory at the mount path (open question OQ-1).
8. WHEN the Developer edits the Local_Config while the Frontend_Service runs, THE Frontend_Service SHALL serve the new content on the next `GET /config.json` without a rebuild.

### Requirement 4: Backend health check and start order

**User Story:** As a developer, I want the frontend to start only after the backend is healthy, so that the landing page never opens against a backend that is not ready.

#### Acceptance Criteria

1. THE Backend_Service SHALL define a Health_Check that requests `GET /backend/v0/health` on container port 8000 and treats status `200` as healthy.
2. THE Health_Check SHALL define an interval, a timeout, a retry count and a start period, each with an explicit value.
3. THE Frontend_Service SHALL declare `depends_on` the Backend_Service with condition `service_healthy`.
4. WHILE the Backend_Service is in state `starting`, THE Compose_Stack SHALL NOT start the Frontend_Service.
5. WHEN the Backend_Service becomes `healthy`, THE Compose_Stack SHALL start the Frontend_Service.
6. IF the Backend_Service becomes `unhealthy` before it was ever healthy, THEN `docker compose up` SHALL exit with a non-zero status and report the Backend_Service as unhealthy.
7. WHEN the Backend_Service is healthy, `docker compose ps` SHALL show the Backend_Service as `healthy`.
8. THE Health_Check SHALL work with the Backend_Image as built by `backend/Dockerfile`, which has no shell and no HTTP client (open question OQ-2).

### Requirement 5: Run the published images

**User Story:** As a developer, I want to start the same stack from the published images, so that I can run the app without building and without installing Go or Node.

#### Acceptance Criteria

1. THE repository SHALL contain a Published_Override that sets the Frontend_Image to `ghcr.io/vietvuh/hello-software-testing/fe` and the Backend_Image to `ghcr.io/vietvuh/hello-software-testing/be`.
2. WHEN a Developer runs `docker compose -f docker-compose.yml -f docker-compose.ghcr.yml up`, THE Compose_Stack SHALL start both services from the published images without building any image locally.
3. THE Published_Override SHALL select the image tag from an Env_File variable with the default `latest`, so that a Developer can run a specific commit SHA.
4. WHEN the Compose_Stack runs with the Published_Override, THE Compose_Stack SHALL use the same Env_File, Local_Config, Health_Check, start order and Port_Variables as without it.
5. THE Run_Locally_Section SHALL document the command of acceptance criterion 5.2.

### Requirement 6: Configurable host ports

**User Story:** As a developer, I want to change the host ports, so that I can start the stack when port 5173 or 8000 is already in use.

#### Acceptance Criteria

1. THE Env_Example SHALL document one Port_Variable for the frontend host port with default `5173` and one for the backend host port with default `8000`.
2. WHEN a Port_Variable is set in the Env_File, THE Compose_Stack SHALL publish the corresponding service on that host port and keep the container port unchanged.
3. WHEN a Port_Variable is not set, THE Compose_Stack SHALL use the default port of acceptance criterion 6.1.
4. WHEN the Developer changes a Port_Variable, THE Run_Locally_Section SHALL tell the Developer to update `CORS_ALLOWED_ORIGINS` in the Env_File and `backendUrl` and `redirectUri` in the Local_Config to the same host and port, and to add the new URL to the Auth0 allowed callback, logout and web origin lists.
5. WHEN the Developer sets the frontend Port_Variable to `5174` and the backend Port_Variable to `8001` and updates the values named in 6.4, THE Frontend_Service SHALL answer on `http://localhost:5174/` and THE Backend_Service SHALL answer `GET http://localhost:8001/backend/v0/health` with status `200`.
6. IF the host port of a service is in use, THEN `docker compose up` SHALL fail with the Docker error for that port.

### Requirement 7: Frontend talks to the local backend

**User Story:** As a developer, I want the landing page to show the welcome message from my local backend, so that I can confirm the two services work together.

#### Acceptance Criteria

1. WHEN the Compose_Stack is up with default ports and a valid Local_Config, a browser opening `http://localhost:5173/` SHALL show the `message` returned by `GET http://localhost:8000/backend/v0/hello`.
2. WHEN a browser at `http://localhost:5173` calls the Backend_Service, THE Backend_Service SHALL include `Access-Control-Allow-Origin: http://localhost:5173` in the response, because the Env_Example default of `CORS_ALLOWED_ORIGINS` is that origin.
3. THE Frontend_Service SHALL reach the Backend_Service through the host-published backend URL in `backendUrl`, because the browser, not the nginx container, calls the backend.

### Requirement 8: No secrets in committed files

**User Story:** As a security reviewer, I want local secrets and tenant values kept out of git, so that no credential is published by accident.

#### Acceptance Criteria

1. THE committed `docker-compose.yml`, Published_Override, Env_Example and Config_Template SHALL contain placeholder values only.
2. THE `.gitignore` SHALL exclude the Env_File and the Local_Config.
3. THE `docker-compose.yml` SHALL NOT embed an Auth0 domain, client id, audience or token as a literal value; it SHALL read them from the Env_File.
4. THE Compose_Stack SHALL run the Backend_Service and the Frontend_Service as the non-root users defined in their images.

### Requirement 9: Run locally documentation

**User Story:** As a student, I want a short "Run locally" section in the root README, so that I can start the app without reading the Compose file.

#### Acceptance Criteria

1. THE root `README.md` SHALL contain a Run_Locally_Section.
2. THE Run_Locally_Section SHALL list the prerequisites (Docker with Compose v2, an Auth0 SPA application and API from FT-3), the steps to create the Env_File and the Local_Config, and the command `docker compose up --build`.
3. THE Run_Locally_Section SHALL list the URLs `http://localhost:5173/` and `http://localhost:8000/backend/v0/health` and the command to stop the stack.
4. THE Run_Locally_Section SHALL document the Published_Override command, the Port_Variables and the values to update when a port changes.
5. THE Run_Locally_Section SHALL describe the symptom and fix for a missing Local_Config (`/config.json` returns `404` and the app shows "Configuration error").
6. THE root `README.md` repository layout table SHALL list the new files at the repository root.

### Requirement 10: Traceability and service scope

**User Story:** As a lecturer, I want the feature linked to its test cases and design, so that students can trace it from requirement to test.

#### Acceptance Criteria

1. THE FT-6 feature file, its task files and its stories SHALL list each acceptance criterion of this document as a Given/When/Then scenario.
2. THE change SHALL touch only the repository root files named in this document, `docs/`, `.gitignore` and the `.kiro/` spec folder, and SHALL NOT edit files under `backend/`, `frontend/` or `playwright/` (AGENTS.md "Scope of work": `docker-compose.yml` is allowed for EP-3).
3. WHEN a test case in `docs/test/FT-6/test-cases/` covers FT-6 behaviour, THE case SHALL have a row in `playwright/test-cases/`.
4. WHEN the Compose file, the Env_Example, the Config_Template or the Published_Override changes, THE change SHALL update the Run_Locally_Section in the same pull request.

## Open questions

| ID | Question | Proposed answer |
| --- | --- | --- |
| OQ-1 | Where do the Config_Template and the Local_Config live, and is the Local_Config copied by hand or generated from the Env_File? | A committed template in a root folder (for example `docker/config.json.tmp`), an untracked `docker/config.json` created by `cp`. Mounting the file with a missing host path creates a directory, so the Run_Locally_Section tells the Developer to copy first. A generating script is not needed for a small example. Design decides. |
| OQ-2 | The Backend_Image is distroless with no shell, `curl` or `wget`, so a Compose `CMD` health check has nothing to run. How is the Health_Check done without editing `backend/`? | Options: (a) add a probe sub-command to the backend binary in a separate backend task (for example `/backend -healthcheck`); (b) use a sidecar probe container; (c) drop to an image with a shell. Proposal: (a), raised as a separate backend task per AGENTS.md; the design records the dependency and this spec's tasks do not edit `backend/`. |
| OQ-3 | Does the Env_Example also carry the Auth0 SPA `clientId`, so a single file configures both services? | No: the Local_Config holds the SPA values, the Env_File holds the backend values. Two files, each with a clear owner. |
| OQ-4 | Should `LOG_LEVEL` appear in the Env_Example? | Yes, as an optional line with default `info`; the source marks it optional. |

## Traceability

| Item | Link |
| --- | --- |
| Feature | `docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md` (FT-6, issue #14) |
| Requirements | REQ-DEL-05, REQ-DEL-11 |
| Depends on | FT-1, FT-2, FT-3, REQ-APP-08 |
| Design source | `.kiro/steering/design.md` ("Containers"), `frontend/design/tech.md` ("Runtime configuration"), `backend/design/tech.md` ("Configuration") |
