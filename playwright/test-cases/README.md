# Test case mapping

The link between the test cases designed in [`docs/test/`](../../docs/test/) and the
Playwright tests that automate them.

| Folder                              | Maps                                | To                      |
| ----------------------------------- | ----------------------------------- | ----------------------- |
| [functional/](functional/README.md) | Functional API test cases (backend) | `playwright/tests/api/` |
| [e2e/](e2e/README.md)               | End-to-end test cases (frontend)    | `playwright/tests/e2e/` |

```text
Story (AC) -> docs/test/<FT-id>/test-cases/TC-*.md -> mapping row here -> tests/**.spec.ts
```

## FT-6 Local environment with Docker Compose

[Test design](../../docs/test/FT-6/test-design.md). The cases check the Compose stack from the command line, so they are `Manual` unless a browser test fits. The health check cases are `Blocked` on the backend probe ([TK-50](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-50-backend-health-probe.md)).

| Test case                                                                                             | Behaviour                                                                                                    | Priority | Spec file                          | Task                                                                                                                           | Status  |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------- |
| [TC-COMPOSE-01](../../docs/test/FT-6/test-cases/TC-COMPOSE-01-TK-46-two-services-one-network.md)      | Compose defines the frontend and backend on one network (Manual: command-line check of the stack)            | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-COMPOSE-02](../../docs/test/FT-6/test-cases/TC-COMPOSE-02-TK-46-host-ports.md)                    | Host ports default to 5173 and 8000 and can be changed (Manual: command-line check of the stack)             | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-COMPOSE-03](../../docs/test/FT-6/test-cases/TC-COMPOSE-03-TK-46-env-example-content.md)           | .env.example documents the variables and holds no real value (Manual: command-line check of the stack)       | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-COMPOSE-04](../../docs/test/FT-6/test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md)              | Local .env and docker/config.json are not committed (Manual: command-line check of the stack)                | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-COMPOSE-05](../../docs/test/FT-6/test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md)     | Config template holds public placeholders and is mounted read-only (Manual: command-line check of the stack) | High     | —                                  | [TK-47](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md)                | Manual  |
| [TC-COMPOSE-06](../../docs/test/FT-6/test-cases/TC-COMPOSE-06-TK-48-published-images-override.md)     | The override selects the published images and keeps the rest (Manual: command-line check of the stack)       | High     | —                                  | [TK-48](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md)            | Manual  |
| [TC-COMPOSE-07](../../docs/test/FT-6/test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md)           | The README has a complete Run locally section (Manual: command-line check of the stack)                      | Medium   | —                                  | [TK-49](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-49-run-locally-docs.md)                     | Manual  |
| [TC-COMPOSE-08](../../docs/test/FT-6/test-cases/TC-COMPOSE-08-TK-46-missing-env-file.md)              | Compose fails when .env is missing (Manual: command-line check of the stack)                                 | Medium   | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-COMPOSE-09](../../docs/test/FT-6/test-cases/TC-COMPOSE-09-TK-47-missing-config-file.md)           | Missing docker/config.json gives the documented symptom (Manual: command-line check of the stack)            | Medium   | —                                  | [TK-47](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md)                | Manual  |
| [TC-STACK-01](../../docs/test/FT-6/test-cases/TC-STACK-01-TK-46-start-the-stack.md)                   | The stack starts and both services answer (Manual: command-line check of the stack)                          | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-STACK-02](../../docs/test/FT-6/test-cases/TC-STACK-02-TK-46-env-reaches-backend.md)               | A value in .env reaches the backend (Manual: command-line check of the stack)                                | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-STACK-03](../../docs/test/FT-6/test-cases/TC-STACK-03-TK-47-config-served-unchanged.md)           | config.json is served unchanged and edits need no rebuild (Manual: command-line check of the stack)          | High     | —                                  | [TK-47](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-47-local-frontend-config.md)                | Manual  |
| [TC-STACK-04](../../docs/test/FT-6/test-cases/TC-STACK-04-TK-46-landing-shows-welcome.md)             | The landing page shows the welcome message from the local backend                                            | High     | `tests/e2e/public/landing.spec.ts` | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Not yet |
| [TC-STACK-05](../../docs/test/FT-6/test-cases/TC-STACK-05-TK-46-cors-header-for-frontend.md)          | The backend allows the local frontend origin (Manual: command-line check of the stack)                       | High     | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-STACK-06](../../docs/test/FT-6/test-cases/TC-STACK-06-TK-46-busy-host-port.md)                    | A busy host port makes the start fail (Manual: command-line check of the stack)                              | Low      | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-STACK-07](../../docs/test/FT-6/test-cases/TC-STACK-07-TK-46-non-root-containers.md)               | Both containers run as a non-root user (Manual: command-line check of the stack)                             | Medium   | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-STACK-08](../../docs/test/FT-6/test-cases/TC-STACK-08-TK-48-run-published-images.md)              | The stack runs from the published images without a local build (Manual: command-line check of the stack)     | Medium   | —                                  | [TK-48](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-48-published-images-override.md)            | Manual  |
| [TC-STACK-09](../../docs/test/FT-6/test-cases/TC-STACK-09-TK-46-other-host-ports.md)                  | The stack works on other host ports (Manual: command-line check of the stack)                                | Medium   | —                                  | [TK-46](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-46-compose-file-and-env.md)                 | Manual  |
| [TC-HEALTH-07](../../docs/test/FT-6/test-cases/TC-HEALTH-07-TK-51-compose-health-check-definition.md) | Compose declares the backend health check and the start order (blocked on TK-50)                             | High     | —                                  | [TK-51](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md) | Blocked |
| [TC-HEALTH-08](../../docs/test/FT-6/test-cases/TC-HEALTH-08-TK-51-frontend-waits-for-backend.md)      | The frontend starts only after the backend is healthy (blocked on TK-50)                                     | High     | —                                  | [TK-51](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md) | Blocked |
| [TC-HEALTH-09](../../docs/test/FT-6/test-cases/TC-HEALTH-09-TK-51-healthy-status-visible.md)          | The backend shows healthy and the probe works in the distroless image (blocked on TK-50)                     | High     | —                                  | [TK-51](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md) | Blocked |
| [TC-HEALTH-10](../../docs/test/FT-6/test-cases/TC-HEALTH-10-TK-51-unhealthy-backend-stops-start.md)   | A backend that never becomes healthy stops the start (blocked on TK-50)                                      | High     | —                                  | [TK-51](../../docs/epics-and-stories/EP-3-environment-and-deployment/FT-6-tasks/TK-51-compose-health-check-and-start-order.md) | Blocked |

## What goes here

Only the mapping. Steps, test data and expected results stay in `docs/test/`, so there is one
place to change them. Unit test and tooling cases in `docs/test/<FT-id>/unit-tests/` are not
listed: Playwright does not run them.

## Columns

| Column    | Meaning                                                           |
| --------- | ----------------------------------------------------------------- |
| Test case | ID, linked to the case file                                       |
| Behaviour | Short title                                                       |
| Priority  | From the case file                                                |
| Spec file | Path under `playwright/`; planned until the status is `Automated` |
| Task      | The task that automates the case                                  |
| Status    | See below                                                         |

| Status      | Meaning                                                    |
| ----------- | ---------------------------------------------------------- |
| `Not yet`   | Designed, no test written                                  |
| `Automated` | A test with this ID in its title exists and runs           |
| `Blocked`   | The case is blocked on an open question in its test design |
| `Manual`    | Deliberately not automated; say why in the row             |

## Rules

1. Every case in `docs/test/*/test-cases/` has exactly one row here.
2. Every Playwright test title starts with a test case ID that has a row here.
3. A pull request that adds or changes a case or a test updates the row and the case file's
   `Automated test` field in the same change.
4. A removed case keeps its ID retired; IDs are never reused.

To add one, follow [Adding a test case](../design/design.md#adding-a-test-case).
