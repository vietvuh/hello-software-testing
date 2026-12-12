# FT-14 Playwright project initialization and layout

| Field | Value |
| --- | --- |
| Issue | [#53](https://github.com/vietvuh/hello-software-testing/issues/53) |
| Epic | EP-1 |
| Status | In progress |
| Requirements | REQ-TST-03, 04, 08, 09; REQ-CON-04; REQ-PRC-01 ([docs/requirements](../../requirements/README.md)) |
| Area | test |
| Design reference | [playwright/design/](../../../playwright/design/) (maintained) |

## Description

Set up the Playwright + TypeScript project in `playwright/` so later features can add
functional (API) and end-to-end tests in an agreed layout, with each test traced back to a
test case in `docs/test/`.

## Design reference

The maintained design is [playwright/design/](../../../playwright/design/) (`product.md`,
`tech.md`, `design.md`) with [playwright/README.md](../../../playwright/README.md). The
location is `playwright/` at the repository root (DEC-24).

## Scope

1. **Design and traceability**: design documents, test case mapping
   ([playwright/test-cases/](../../../playwright/test-cases/README.md)), README, and the
   links from AGENTS.md and `.kiro/steering`.
2. **Project scaffold**: `package.json` with lockfile, TypeScript strict, the five projects
   (`setup`, `api-public`, `api-auth`, `e2e-public`, `e2e-auth`), folder layout and
   environment handling.
3. **Quality checks**: ESLint, Prettier and type check behind one `npm run check` command.
4. **Proof of the layout**: fixtures, one API client and one automated test case,
   `TC-HEALTH-04`, run against the local backend.

Out of scope:

- Automating the other test cases, which belongs to the features that add the suites (FT-1:
  TK-36 to TK-40).
- The browser login setup and secured tests: they need the Auth0 application (FT-3) and
  frontend login (FT-8, FT-13).
- Playwright CI workflows, and running tests against the Docker Compose stack (FT-7).
- k6 performance tests.

## Feature acceptance criteria

```gherkin
Scenario: Public API test runs from a fresh clone
  Given the backend is running on http://localhost:8000
  And no Auth0 values are configured
  When I follow playwright/README.md and run "npm run test:api:public"
  Then TC-HEALTH-04 passes
  And no login is attempted

Scenario: Quality checks pass
  When I run "npm run check" in playwright/
  Then formatting, lint and type check pass

Scenario: Automated test is traceable
  Given TC-HEALTH-04 is automated
  When I open playwright/test-cases/functional/README.md
  Then its row links the case and names the spec file with status "Automated"
```

## Tasks

Purely technical feature, so it breaks down directly into tasks (no user stories).

| ID | Task | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-32](FT-14-tasks/TK-32-playwright-design-and-mapping.md) | Playwright design documents, test case mapping and steering | — | M | In progress | [#55](https://github.com/vietvuh/hello-software-testing/issues/55) |
| [TK-33](FT-14-tasks/TK-33-scaffold-playwright-project.md) | Scaffold the Playwright + TypeScript project | TK-32 | M | Draft | [#56](https://github.com/vietvuh/hello-software-testing/issues/56) |
| [TK-34](FT-14-tasks/TK-34-playwright-lint-format.md) | Lint, formatting and type check | TK-33 | S | Draft | [#57](https://github.com/vietvuh/hello-software-testing/issues/57) |
| [TK-35](FT-14-tasks/TK-35-first-api-test.md) | Fixtures, health client and first API test | TK-33, TK-5 | S | Draft | [#58](https://github.com/vietvuh/hello-software-testing/issues/58) |

Suggested order: TK-32 → TK-33 → TK-34, TK-35.

## Test focus

- A public-only run needs no credentials (run with no `.env`).
- A failing check is visible: a broken assertion, a missing `await` and a type error each
  make the matching command fail.

## Dependencies

- FT-1 TK-5 provides `GET /backend/v0/health`.
