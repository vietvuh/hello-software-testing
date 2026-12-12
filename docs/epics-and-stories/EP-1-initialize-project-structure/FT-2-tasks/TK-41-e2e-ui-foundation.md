# TK-41 E2E foundation: UI fixtures, config stub and page objects

| Field | Value |
| --- | --- |
| Issue | [#67](https://github.com/vietvuh/hello-software-testing/issues/67) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-TST-04 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-33, TK-17 |
| Estimate | S |

## Description

Build what the FT-2 E2E specs share:

- `src/fixtures/ui.fixture.ts`: page objects and a `configStub` fixture that answers
  `GET /config.json` with a given status and body, holds a response until released, and counts
  the requests.
- `test-data/config/valid.json`: the valid config of the
  [test design](../../../test/FT-2/test-design.md#test-environment). Invalid variants are
  derived from it in code.
- `src/ui/components/top-bar.ts`, `src/ui/pages/app-shell.page.ts` (headings) and
  `src/ui/pages/config-error.page.ts`.
- An `npm` script that runs the `e2e-public` project, documented in
  [playwright/README.md](../../../../playwright/README.md), and the matching updates to
  [playwright/design/](../../../../playwright/design/).

The page objects expect the app to have `banner` and `main` landmarks (TK-17 app layout).

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

## Acceptance criteria

```gherkin
Scenario: Public E2E run needs no backend or credentials
  Given only the frontend is running and no .env file exists
  When I run the e2e-public project
  Then no login is attempted and no backend is needed

Scenario: Config can be stubbed
  Given a test uses configStub with a 404 answer
  When the page opens
  Then the app receives the 404 and the fixture reports one request
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
