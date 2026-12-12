# Implementation Plan: TK-41 E2E foundation: UI fixtures, config stub and page objects

## Overview

Build the shared fixture layer the FT-2 E2E specs (TK-42 to TK-45) will import: the valid
config test data, three Page Objects, the `configStub` fixture, the `ui.fixture.ts` module
that wires them together, and the documentation updates that record the new files and the
backend-free `e2e-public` run. No new `docs/test/` case is added — TK-41 is foundation only.

## Tasks

- [x] 1. Add the valid config test data
  - Create `playwright/test-data/config/valid.json` with exactly the valid config from
    `docs/test/FT-2/test-design.md#test-environment` (placeholder values only, no real
    tenant or client id).
  - _Requirements: 2.1, 2.4_

- [x] 2. Implement the Page Objects
  - [x] 2.1 Create `playwright/src/ui/components/top-bar.ts`
    - `TopBar` locates its root by role `banner` and exposes a `login()` locator that
      accepts either role `link` or role `button` with accessible name "Login" (confirmed
      against `frontend/src/layouts/AppLayout/TopBar.tsx`, which currently renders a link).
    - _Requirements: 3.1, 3.2_

  - [x] 2.2 Create `playwright/src/ui/pages/app-shell.page.ts`
    - `AppShellPage` exposes `main` (role `main`), `goto(hashPath)` to navigate to
      `/#${hashPath}`, and `heading(name)` to locate a heading by accessible name inside
      `main`.
    - _Requirements: 3.3, 3.4_

  - [x] 2.3 Create `playwright/src/ui/pages/config-error.page.ts`
    - `ConfigErrorPage` exposes `alert` (role `alert`) and `heading` (the "Configuration
      error" heading inside it); it asserts no other text.
    - _Requirements: 3.5, 3.7_

- [x] 3. Implement the `configStub` fixture and `ui.fixture.ts`
  - [x] 3.1 Implement the `configStub` route handler
    - In `playwright/src/fixtures/ui.fixture.ts`, add `installConfigStub(page)` using
      `page.route('**/config.json', ...)`: `set(answer)` to change the status/body served
      (JSON for an object body, raw for a string body), `hold()`/`release()` to delay and
      then flush matching requests, `abort()` to simulate a failed connection, and a
      `requestCount` counter incremented on every matching request.
    - Default answer before any `set()` call is `{ status: 200, body: validConfig }` from
      the Task 1 file.
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.6, 1.7, 1.8, 1.9_

  - [x] 3.2 Wire the `configStub` and Page Object fixtures into `test`/`expect`
    - Extend `base` with `configStub`, `topBar`, `appShellPage`, `configErrorPage`; release
      any held request during fixture teardown so a test cannot hang the worker; export
      `validConfig` alongside `test`/`expect`.
    - Verify no import in this file reaches `src/auth/` or the Auth0-only getters of
      `src/config/env.ts`.
    - _Requirements: 1.10, 2.2, 3.6, 4.4_

  - [x] 3.3 Write a temporary verification spec for the fixture
    - Add a throwaway spec under `playwright/tests/e2e/public/` (for example
      `_tk41-verify.spec.ts`) that: stubs a 404 and asserts the app shows the configured
      error screen via `configErrorPage` and that `requestCount` is 1; stubs a raw
      non-JSON string body with `status: 200`; exercises `hold()` then `release()`; calls
      `abort()`. Delete this file in Task 6 once it has served its purpose — it is not a
      designed test case and must not remain as a permanent spec.
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.10, 6.2_

- [x] 4. Add the `e2e-public` npm script and confirm it needs no backend
  - Confirm (or add, if missing) `"test:e2e:public": "playwright test --project=e2e-public"`
    in `playwright/package.json`; `playwright.config.ts` already defines `e2e-public` with
    no `dependencies`, so it never triggers the `setup` project.
  - Run `npx playwright test --project=e2e-public --list --pass-with-no-tests` with no
    `playwright/.env` file present to confirm the project loads using only the default
    `APP_BASE_URL`.
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [-] 5. Checkpoint — fixtures compile and the temporary spec passes
  - Run `npm run check` and the temporary spec from Task 3.3 against the running frontend
    (`pnpm dev` in `frontend/`, or the Compose stack) with
    `npx playwright test --project=e2e-public -g TK-41`.
  - Ensure all tests pass, ask the user if questions arise.

- [~] 6. Remove the temporary verification spec
  - Delete the spec added in Task 3.3 now that the fixture behaviour it checked is proven;
    TK-42/TK-43 will add the real, designed specs that exercise the same fixture.
  - _Requirements: 6.3_

- [~] 7. Update `playwright/README.md`
  - Add the new files (`ui.fixture.ts` additions, `top-bar.ts`, `app-shell.page.ts`,
    `config-error.page.ts`, `test-data/config/valid.json`) to "What is where", and state
    next to `test:e2e:public` that the FT-2 E2E specs it will run need only the frontend
    (no backend, no credentials, no `.env`).
  - _Requirements: 5.1_

- [~] 8. Update `playwright/design/design.md`
  - Update the opening status paragraph to move the Page Objects and `configStub` out of
    "Still missing" into "Built in TK-41".
  - Add `configStub`, `valid.json` and the three new Page Objects to the project layout
    tree and the "Shared code" / `src/fixtures/ui.fixture.ts` section, replacing the
    placeholder `landingPage`/`loginPage`/`profilePage` example with the fixtures TK-41
    actually built (or keep both if TK-42+ will still add page-specific Page Objects —
    state which).
  - _Requirements: 5.2_

- [~] 9. Update `playwright/design/tech.md`
  - In the Scripts section or the projects table, note that `e2e-public` (like
    `api-public`) needs no backend for the FT-2 cases and starts no `setup` project.
  - _Requirements: 5.3_

- [~] 10. Update traceability docs
  - Mark TK-41 `Status: Done` in
    `docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-41-e2e-ui-foundation.md`
    and in the FT-2 task table
    (`docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md`).
    Do not add a row to `playwright/test-cases/e2e/README.md`: TK-41 adds no test case.
  - _Requirements: 5.4, 5.5_

- [~] 11. Final checkpoint — full quality gate
  - Run `npm run check` in `playwright/` once more after the documentation updates land
    (Prettier can reformat edited Markdown-adjacent code blocks) and confirm no leftover
    temporary spec file remains.
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP; Task 3.3's spec is
  still required to produce evidence for Task 5's checkpoint even though it is marked
  optional for implementation purposes, but it must be deleted in Task 6 either way.
- No PBT library is added by this task; Properties 1 and 2 in the design are verified by
  the example-based checks in Task 3.3, not by a generator-driven test.
- TK-42 to TK-45 (not part of this spec) will add the real `docs/test/FT-2/test-cases/`
  driven specs under `tests/e2e/public/` that consume `ui.fixture.ts`.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2.1", "2.2", "2.3"] },
    { "id": 1, "tasks": ["3.1"] },
    { "id": 2, "tasks": ["3.2"] },
    { "id": 3, "tasks": ["3.3", "4"] },
    { "id": 4, "tasks": ["5"] },
    { "id": 5, "tasks": ["6"] },
    { "id": 6, "tasks": ["7", "8", "9", "10"] },
    { "id": 7, "tasks": ["11"] }
  ]
}
```
