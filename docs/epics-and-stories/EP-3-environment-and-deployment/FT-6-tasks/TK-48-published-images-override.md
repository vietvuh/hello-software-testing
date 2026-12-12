# TK-48 Override to run the published images

| Field | Value |
| --- | --- |
| Issue | [#74](https://github.com/vietvuh/hello-software-testing/issues/74) |
| Feature | [FT-6](../FT-6-local-environment-docker-compose.md) |
| Status | Draft |
| Requirements | REQ-DEL-05 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-46 |
| Estimate | S |

## Description

Add `docker-compose.ghcr.yml`. It sets `image` to
`ghcr.io/vietvuh/hello-software-testing/be:${IMAGE_TAG:-latest}` and the `/fe` equivalent,
and clears `build` for both services. Everything else (env file, config mount, ports,
health check) comes from `docker-compose.yml`.

Implements spec task 2.2.

## Acceptance criteria

Scenarios 5.1 to 5.5 in
[FT-6](../FT-6-local-environment-docker-compose.md#detailed-acceptance-criteria).

```gherkin
Scenario: Published images, no build
  When I run "docker compose -f docker-compose.yml -f docker-compose.ghcr.yml up"
  Then both services start from the ghcr.io images and nothing is built

Scenario: Tag from the environment
  Given IMAGE_TAG is unset
  When I run "docker compose -f docker-compose.yml -f docker-compose.ghcr.yml config"
  Then both images use the tag "latest"
```

## Test cases
[Test design](../../../test/FT-6/test-design.md).
- [TC-COMPOSE-06](../../../test/FT-6/test-cases/TC-COMPOSE-06-TK-48-published-images-override.md) The override selects the published images and keeps the rest
- [TC-STACK-08](../../../test/FT-6/test-cases/TC-STACK-08-TK-48-run-published-images.md) The stack runs from the published images without a local build
- [TC-COMPOSE-07](../../../test/FT-6/test-cases/TC-COMPOSE-07-TK-49-run-locally-section.md) The README has a complete Run locally section (related)

## Definition of done

- [ ] `docker-compose.ghcr.yml` merged through a PR
- [ ] Merged `config` output has no `build` key
- [ ] Acceptance criteria checked (needs a published `latest` image for the run check)
