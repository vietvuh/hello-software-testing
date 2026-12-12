# TK-49 "Run locally" documentation

| Field | Value |
| --- | --- |
| Issue | [#75](https://github.com/vietvuh/hello-software-testing/issues/75) |
| Feature | [FT-6](../FT-6-local-environment-docker-compose.md) |
| Status | Draft |
| Requirements | REQ-DEL-05, REQ-DEL-11 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-46, TK-47, TK-48 |
| Estimate | S |

## Description

Add a "Run locally" section to the root `README.md` and list the new root files in the
README and AGENTS.md layout tables. Keep it short: prerequisites, the two `cp` commands,
`docker compose up --build`, URLs, stop command, published-images command, port variables
and the values to update on a port change, and the missing `docker/config.json` symptom
and fix. Update the section whenever the Compose file, `.env.example`, the config template
or the override changes.

Implements spec tasks 4.1 and 4.2.

## Acceptance criteria

Scenarios 6.4, 9.1 to 9.6 and 10.4 in
[FT-6](../FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria).

```gherkin
Scenario: A student starts the app from the README alone
  Given Docker with Compose v2 and an Auth0 SPA application and API
  When I follow the "Run locally" section step by step
  Then http://localhost:5173/ shows the welcome message from the local backend

Scenario: Missing config symptom
  Then the section describes the 404 on /config.json, the "Configuration error" screen and the fix
```

## Test cases
[Test design](../../../test/FT-6/test-design.md).
- [TC-COMPOSE-07](../../../test/FT-6/test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) The README has a complete Run locally section
- [TC-STACK-09](../../../test/FT-6/test-cases/TC-STACK-09-TK-46-other-host-ports.md) The stack works on other host ports (related)

## Definition of done

- [ ] README and AGENTS.md updated through a PR
- [ ] Acceptance criteria checked
