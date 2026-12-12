# Test design: FT-6 Local environment with Docker Compose
| Field | Value |
| --- | --- |
| Feature | [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) |
| Tasks under test | [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md), [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md), [TK-48](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md), [TK-49](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-49-run-locally-docs.md), [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md); [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md) (backend, only as the blocker of the health cases) |
| Requirements | REQ-DEL-05, REQ-APP-08 (health), REQ-APP-11 (config) |
| Level | Smoke checks of the Compose stack (command line); browser check for the landing page, tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |
## Table of contents
- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [Decision table for host ports](#decision-table-for-host-ports)
  - [State transitions for start order](#state-transitions-for-start-order)
  - [Equivalence partitioning for configuration files](#equivalence-partitioning-for-configuration-files)
- [Test cases](#test-cases)
- [Coverage](#coverage)
- [Open questions](#open-questions)
## Scope
In: the Compose files, `.env.example`, `docker/config.json.tmp` and the ignore rules; starting the stack and the checks that follow from it (frontend answers, backend health, welcome message, CORS header, config served); the published-images override; the "Run locally" README section; and the backend health check with the start order.
Out of scope:
- Backend and frontend behaviour: tested in FT-1 and FT-2. The cases here only use `/health`, `/hello` and the landing page to prove the stack is wired correctly.
- The health probe itself ([TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)): a backend task, covered by backend unit tests. FT-6 only has cases for what Compose does with it.
- Scenarios 10.2 and 10.3 (scope and traceability): reviewed in the pull request, not tested.
- Non-local environments, TLS, reverse proxy.
- Login through Auth0: needs a tenant and is covered by FT-8.
Tasks covered:
- [TK-46](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)
- [TK-47](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md)
- [TK-48](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md)
- [TK-49](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-49-run-locally-docs.md)
- [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)
- [TK-51](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md)
## Test basis
- [FT-6](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md): feature and detailed acceptance criteria (scenarios N.M), and the TK-46 to TK-51 criteria.
- [Spec requirements](../../../.kiro/specs/ft-6-local-environment-docker-compose/requirements.md) and [design](../../../.kiro/specs/ft-6-local-environment-docker-compose/design.md).
- [product.md](../../../.kiro/steering/product.md): `/health`, `/hello` and CORS contracts. [backend/api/openapi.yaml](../../../backend/api/openapi.yaml) for their bodies.
## Test environment
- A machine with Docker and Compose v2.24.4 or later, and the repository checked out. Ports 5173 and 8000 are free except in the busy-port case.
- `.env` and `docker/config.json` are created from their templates with scratch values. An Auth0 tenant is not needed: no case logs in.
- The published-images case needs the `ghcr.io` images to exist.
- The functional and E2E test suites are not the main tool here. Most cases are command-line checks marked `Manual` in [playwright/test-cases/README.md](../../../playwright/test-cases/README.md). The landing page case is the one browser check. Health responses are already automated as TC-HEALTH-04 to TC-HEALTH-06.
## Techniques
### Decision table for host ports
| Frontend variable | Backend variable | Published frontend | Published backend | Case |
| --- | --- | --- | --- | --- |
| unset | unset | 5173:5173 | 8000:8000 | [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md) |
| 5174 | 8001 | 5174:5173 | 8001:8000 | [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md), [TC-STACK-09](test-cases/TC-STACK-09-TK-46-other-host-ports.md) |
| 5173 (busy) | any | start fails | not started | [TC-STACK-06](test-cases/TC-STACK-06-TK-46-busy-host-port.md) |
The container port never changes, so the backend `PORT` stays `8000`.
### State transitions for start order
```text
backend: created -> starting -> healthy -> frontend created -> frontend running
                         |
                         +-> unhealthy -> frontend never starts, `up` exits non-zero
```
Cases: [TC-HEALTH-08](test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md) (starting to healthy), [TC-HEALTH-10](test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) (unhealthy), [TC-HEALTH-09](test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md) (healthy status). All are blocked on [TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md).
### Equivalence partitioning for configuration files
| Input | Partitions | Cases |
| --- | --- | --- |
| `.env` | present with values; missing; `AUTH0_DOMAIN` empty | [TC-STACK-01](test-cases/TC-STACK-01-TK-46-start-the-stack.md), [TC-COMPOSE-08](test-cases/TC-COMPOSE-08-TK-46-missing-env-file.md), [TC-HEALTH-10](test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) |
| `docker/config.json` | present and valid; missing | [TC-STACK-01](test-cases/TC-STACK-01-TK-46-start-the-stack.md), [TC-COMPOSE-09](test-cases/TC-COMPOSE-09-TK-47-missing-config-file.md) |
| `IMAGE_TAG` | unset; a commit SHA | [TC-COMPOSE-06](test-cases/TC-COMPOSE-06-TK-48-published-images-override.md) |
## Test cases
| Case | Behaviour | Type | Priority | Status |
| --- | --- | --- | --- | --- |
| [TC-COMPOSE-01](test-cases/TC-COMPOSE-01-TK-46-two-services-one-network.md) | Compose defines the frontend and backend on one network | Positive | High | Manual |
| [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md) | Host ports default to 5173 and 8000 and can be changed | Boundary | High | Manual |
| [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) | .env.example documents the variables and holds no real value | Security | High | Manual |
| [TC-COMPOSE-04](test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md) | Local .env and docker/config.json are not committed | Security | High | Manual |
| [TC-COMPOSE-05](test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) | Config template holds public placeholders and is mounted read-only | Positive | High | Manual |
| [TC-COMPOSE-06](test-cases/TC-COMPOSE-06-TK-48-published-images-override.md) | The override selects the published images and keeps the rest | Positive | High | Manual |
| [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) | The README has a complete Run locally section | Positive | Medium | Manual |
| [TC-COMPOSE-08](test-cases/TC-COMPOSE-08-TK-46-missing-env-file.md) | Compose fails when .env is missing | Negative | Medium | Manual |
| [TC-COMPOSE-09](test-cases/TC-COMPOSE-09-TK-47-missing-config-file.md) | Missing docker/config.json gives the documented symptom | Negative | Medium | Manual |
| [TC-STACK-01](test-cases/TC-STACK-01-TK-46-start-the-stack.md) | The stack starts and both services answer | Positive | High | Manual |
| [TC-STACK-02](test-cases/TC-STACK-02-TK-46-env-reaches-backend.md) | A value in .env reaches the backend | Positive | High | Manual |
| [TC-STACK-03](test-cases/TC-STACK-03-TK-47-config-served-unchanged.md) | config.json is served unchanged and edits need no rebuild | Positive | High | Manual |
| [TC-STACK-04](test-cases/TC-STACK-04-TK-46-landing-shows-welcome.md) | The landing page shows the welcome message from the local backend | Positive | High | Not yet |
| [TC-STACK-05](test-cases/TC-STACK-05-TK-46-cors-header-for-frontend.md) | The backend allows the local frontend origin | Positive | High | Manual |
| [TC-STACK-06](test-cases/TC-STACK-06-TK-46-busy-host-port.md) | A busy host port makes the start fail | Negative | Low | Manual |
| [TC-STACK-07](test-cases/TC-STACK-07-TK-46-non-root-containers.md) | Both containers run as a non-root user | Security | Medium | Manual |
| [TC-STACK-08](test-cases/TC-STACK-08-TK-48-run-published-images.md) | The stack runs from the published images without a local build | Positive | Medium | Manual |
| [TC-STACK-09](test-cases/TC-STACK-09-TK-46-other-host-ports.md) | The stack works on other host ports | Positive | Medium | Manual |
| [TC-HEALTH-07](test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) | Compose declares the backend health check and the start order | Positive | High | Blocked |
| [TC-HEALTH-08](test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md) | The frontend starts only after the backend is healthy | State transition | High | Blocked |
| [TC-HEALTH-09](test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md) | The backend shows healthy and the probe works in the distroless image | Positive | High | Blocked |
| [TC-HEALTH-10](test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) | A backend that never becomes healthy stops the start | Negative | High | Blocked |
IDs: COMPOSE and STACK are new areas. HEALTH continues after TC-HEALTH-06 (FT-1).
## Coverage
Every acceptance criterion of the spec (requirement.criterion) with the cases that check it. Criteria 10.1 to 10.3 are about this documentation and are met by this design and the mapping rows.
| Scenario | Test cases |
| --- | --- |
| 1.1 | [TC-COMPOSE-01](test-cases/TC-COMPOSE-01-TK-46-two-services-one-network.md) |
| 1.2 | [TC-COMPOSE-01](test-cases/TC-COMPOSE-01-TK-46-two-services-one-network.md) |
| 1.3 | [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md) |
| 1.4 | [TC-STACK-01](test-cases/TC-STACK-01-TK-46-start-the-stack.md) |
| 1.5 | [TC-STACK-01](test-cases/TC-STACK-01-TK-46-start-the-stack.md) |
| 1.6 | [TC-STACK-01](test-cases/TC-STACK-01-TK-46-start-the-stack.md) |
| 2.1 | [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) |
| 2.2 | [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) |
| 2.3 | [TC-COMPOSE-04](test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md) |
| 2.4 | [TC-STACK-02](test-cases/TC-STACK-02-TK-46-env-reaches-backend.md) |
| 2.5 | [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md) |
| 2.6 | [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) |
| 2.7 | [TC-COMPOSE-08](test-cases/TC-COMPOSE-08-TK-46-missing-env-file.md) |
| 2.8 | [TC-HEALTH-10](test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) |
| 3.1 | [TC-COMPOSE-05](test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) |
| 3.2 | [TC-COMPOSE-05](test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) |
| 3.3 | [TC-COMPOSE-04](test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md) |
| 3.4 | [TC-COMPOSE-05](test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) |
| 3.5 | [TC-COMPOSE-05](test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) |
| 3.6 | [TC-STACK-03](test-cases/TC-STACK-03-TK-47-config-served-unchanged.md) |
| 3.7 | [TC-COMPOSE-09](test-cases/TC-COMPOSE-09-TK-47-missing-config-file.md) |
| 3.8 | [TC-STACK-03](test-cases/TC-STACK-03-TK-47-config-served-unchanged.md) |
| 4.1 | [TC-HEALTH-07](test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) |
| 4.2 | [TC-HEALTH-07](test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) |
| 4.3 | [TC-HEALTH-07](test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) |
| 4.4 | [TC-HEALTH-08](test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md) |
| 4.5 | [TC-HEALTH-08](test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md) |
| 4.6 | [TC-HEALTH-10](test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md) |
| 4.7 | [TC-HEALTH-09](test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md) |
| 4.8 | [TC-HEALTH-09](test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md) |
| 5.1 | [TC-COMPOSE-06](test-cases/TC-COMPOSE-06-TK-48-published-images-override.md) |
| 5.2 | [TC-STACK-08](test-cases/TC-STACK-08-TK-48-run-published-images.md) |
| 5.3 | [TC-COMPOSE-06](test-cases/TC-COMPOSE-06-TK-48-published-images-override.md) |
| 5.4 | [TC-COMPOSE-06](test-cases/TC-COMPOSE-06-TK-48-published-images-override.md) |
| 5.5 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 6.1 | [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) |
| 6.2 | [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md) |
| 6.3 | [TC-COMPOSE-02](test-cases/TC-COMPOSE-02-TK-46-host-ports.md) |
| 6.4 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 6.5 | [TC-STACK-09](test-cases/TC-STACK-09-TK-46-other-host-ports.md) |
| 6.6 | [TC-STACK-06](test-cases/TC-STACK-06-TK-46-busy-host-port.md) |
| 7.1 | [TC-STACK-04](test-cases/TC-STACK-04-TK-46-landing-shows-welcome.md) |
| 7.2 | [TC-STACK-05](test-cases/TC-STACK-05-TK-46-cors-header-for-frontend.md) |
| 7.3 | [TC-COMPOSE-05](test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) |
| 8.1 | [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) |
| 8.2 | [TC-COMPOSE-04](test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md) |
| 8.3 | [TC-COMPOSE-03](test-cases/TC-COMPOSE-03-TK-46-env-example-content.md) |
| 8.4 | [TC-STACK-07](test-cases/TC-STACK-07-TK-46-non-root-containers.md) |
| 9.1 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 9.2 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 9.3 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 9.4 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 9.5 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 9.6 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 10.4 | [TC-COMPOSE-07](test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) |
| 10.1 | This test design (coverage table) |
| 10.2 | Not tested: checked in the pull request |
| 10.3 | [playwright/test-cases/README.md](../../../playwright/test-cases/README.md), one row per case |
## Open questions
| ID | Question | Effect |
| --- | --- | --- |
| OQ-1 | The health check needs the probe sub-command of the backend binary ([TK-50](../../../epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)). Its path and flag (`/backend -healthcheck`) are not final. | TC-HEALTH-07 to TC-HEALTH-10 are `Blocked` until TK-50 is merged and an image with the probe is built. |
| OQ-2 | Compose checks are command-line checks, outside the `@api` and `@e2e` levels of the test rules. Should a later task script them (for example in FT-7)? | The cases are marked `Manual` until decided. |
