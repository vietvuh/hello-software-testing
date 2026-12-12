# TK-47 Local frontend config.json and template

| Field | Value |
| --- | --- |
| Issue | [#73](https://github.com/vietvuh/hello-software-testing/issues/73) |
| Feature | [FT-6](../FT-6-local-environment-docker-compose.md) |
| Status | Draft |
| Requirements | REQ-DEL-05, REQ-DEL-11 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-46 |
| Estimate | S |

## Description

Commit `docker/config.json.tmp` with placeholder Auth0 values, `backendUrl`
`http://localhost:8000` and `redirectUri` `http://localhost:5173/`. A developer copies it to
the untracked `docker/config.json`, which Compose mounts read-only over
`/usr/share/nginx/html/config.json`. Add `docker/config.json` to `.gitignore`. A missing
host file makes Docker create a directory there, so the README documents the symptom and
fix (TK-49).

Implements spec tasks 1.2, 1.3 and the mount of 2.1.

## Acceptance criteria

Scenarios 3.1 to 3.8 in
[FT-6](../FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria).

```gherkin
Scenario: Config served unchanged
  Given the stack is up with a valid docker/config.json
  When I request GET http://localhost:5173/config.json
  Then the status is 200 and the body is byte-identical to docker/config.json

Scenario: Edit without rebuild
  When I edit docker/config.json while the stack runs
  Then the next GET /config.json returns the new content

Scenario: Not committed
  When I run "git check-ignore docker/config.json"
  Then the file is listed
```

## Test cases
[Test design](../../../test/FT-6/test-design.md).
- [TC-COMPOSE-05](../../../test/FT-6/test-cases/TC-COMPOSE-05-TK-47-config-template-and-mount.md) Config template holds public placeholders and is mounted read-only
- [TC-COMPOSE-09](../../../test/FT-6/test-cases/TC-COMPOSE-09-TK-47-missing-config-file.md) Missing docker/config.json gives the documented symptom
- [TC-STACK-03](../../../test/FT-6/test-cases/TC-STACK-03-TK-47-config-served-unchanged.md) config.json is served unchanged and edits need no rebuild
- [TC-COMPOSE-04](../../../test/FT-6/test-cases/TC-COMPOSE-04-TK-46-git-ignore-rules.md) Local .env and docker/config.json are not committed (related)
- [TC-COMPOSE-07](../../../test/FT-6/test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) The README has a complete Run locally section (related)
- [TC-STACK-04](../../../test/FT-6/test-cases/TC-STACK-04-TK-46-landing-shows-welcome.md) The landing page shows the welcome message from the local backend (related)
- [TC-STACK-09](../../../test/FT-6/test-cases/TC-STACK-09-TK-46-other-host-ports.md) The stack works on other host ports (related)

## Definition of done

- [ ] `docker/config.json.tmp` and the `.gitignore` rule merged through a PR
- [ ] Template holds public placeholder values only
- [ ] Acceptance criteria checked
