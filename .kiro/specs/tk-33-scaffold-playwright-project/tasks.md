# Implementation Plan: TK-33 Scaffold the Playwright + TypeScript project

## Overview

Create the Playwright project in `playwright/` from the target files in `tech.md` and `design.md`, verify it with scripted commands, then update the documents. Work stays in `playwright/` and `docs/`. TK-34 (lint, format) and TK-35 (client, fixtures, first test) are separate. No test is written, so there are no unit or property test tasks.

## Tasks

- [x] 1. Create the package and TypeScript configuration
  - [x] 1.1 Create `playwright/package.json`, `.nvmrc` and install dependencies
    - `"private": true`, `"type": "module"`, `engines.node` for Node 26, scripts from `tech.md` plus `typecheck`
    - Install `@playwright/test`, `typescript`, `@types/node` and `dotenv` as dev dependencies; commit `package-lock.json`
    - `.nvmrc` contains `26`
    - Record the installed versions, the Node version and the npm version for the TK_33_Document
    - _Requirements: 1.1, 1.2, 1.3, 1.5_
  - [x] 1.2 Create `playwright/tsconfig.json`
    - Copy the compiler options and `include` from `tech.md`
    - _Requirements: 2.1_

- [x] 2. Create the shared configuration code
  - [x] 2.1 Create `src/auth/auth.paths.ts`
    - Export `STORAGE_STATE` and `TOKENS_FILE`
    - _Requirements: 4.6_
  - [x] 2.2 Create `src/config/env.ts`
    - Lazy getters: defaults for the two base URLs, `required()` for `tokenUrl`, `clientId`, `username`, `password`
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [x] 2.3 Create `.env.example`
    - Placeholders from `tech.md`, no real value
    - _Requirements: 4.5_

- [x] 3. Create the Playwright configuration
  - [x] 3.1 Create `playwright.config.ts` with the five projects
    - Copy from `tech.md`; keep `setup` with `trace` and `screenshot` off; reporters `list`, `html`, `junit`
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [x] 4. Create the folder layout and ignore rules
  - [x] 4.1 Create `playwright/.gitignore`
    - `node_modules/`, `.auth/`, `.env`, `test-results/`, `playwright-report/`, `results/`
    - _Requirements: 5.1, 5.3_
  - [x] 4.2 Create the folders with `.gitkeep`
    - `src/config` and `src/auth` already hold files, so they need none
    - `src/api/clients`, `src/ui/pages`, `src/ui/components`, `src/fixtures`, `tests/setup`, `tests/api/public`, `tests/api/secured`, `tests/e2e/public`, `tests/e2e/secured`, `test-data`
    - Add no client, fixture, Page Object, spec or lint configuration
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 5. Verify the scaffold
  - [x] 5.1 Verify install and type check (V1, V2)
    - In a clean copy without `node_modules`: `npm ci`, then `git diff --exit-code package-lock.json`; then `npm run typecheck`
    - Fix the cause in the scaffold if either fails
    - _Requirements: 1.4, 2.2_
  - [x] 5.2 Verify the configuration and the empty-suite behaviour (V3, V7)
    - Try `npx playwright test --list --pass-with-no-tests`; if it fails, run `npx playwright test --list` and note the "No tests found" result
    - Confirm the five projects and their dependencies from the resolved configuration
    - Break the config temporarily (for example a wrong import) and confirm a non-zero exit with a different message; restore it
    - _Requirements: 3.1, 3.2, 3.5, 3.6, 7.1, 7.2_
  - [x] 5.3 Verify environment defaults (V4)
    - With no `.env`: defaults returned; each variable overrides; a missing secured variable throws naming it; reading only the base URLs never throws
    - Use a temporary spec or script and delete it afterwards
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [x] 5.4 Verify git behaviour and layout (V5, V6)
    - Create `.env`, `.auth/tokens.json` and `playwright-report/index.html`; confirm `git status --short playwright/` lists none, `.env.example` is not ignored, then delete the three files
    - Compare `find playwright -type d` with Requirement 6.1; confirm nothing from TK-34 or TK-35 exists
    - _Requirements: 5.2, 5.3, 6.1, 6.3_

- [x] 6. Checkpoint
  - Ensure all checks in task 5 pass, ask the user if questions arise

- [x] 7. Update documents and the backlog
  - [x] 7.1 Update `playwright/design/tech.md`, `design.md` and `playwright/README.md`
    - Replace "not scaffolded yet" with what is still missing (TK-34, TK-35, setup spec, secured tests)
    - README: Node 26 via `.nvmrc`, `npm ci`, `.env` optional, `npx playwright install chromium` before E2E runs, the list command chosen in 5.2
    - Fix any example in `tech.md` or `design.md` that the real run showed to be wrong
    - _Requirements: 7.3, 8.1, 8.2, 8.4_
  - [x] 7.2 Update the TK_33_Document and the FT-14 feature file
    - Add a `## Verification` table with one row per acceptance scenario (install and list, defaults, secrets and output stay out of git), plus versions and the Node and npm versions used
    - Record the empty-suite decision
    - Set status `Done` in the task file and in the TK-33 row of the FT-14 feature file; tick "Acceptance criteria checked"; leave "merged through a PR with green CI" unticked until the PR merges
    - _Requirements: 7.3, 8.3, 8.4_

- [x] 8. Final check
  - Run `git status` and confirm changes are only under `playwright/` and `docs/`; confirm no secret or generated output is staged
  - _Requirements: 5.2, 8.4_

## Notes

- No tasks are marked optional: creating and verifying the scaffold is the deliverable.
- TK-34 (lint, format) and TK-35 (health client, fixtures, first test) have their own specs; do not start them here.
- The design has no Correctness Properties section, so there are no property test tasks.
- Task 5.2 decides how the README describes `--list` on an empty suite; task 7.1 uses that result.
- The development machine may run an older Node than 26; record the version used in the TK_33_Document.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "2.1", "2.2", "2.3", "4.1", "4.2"] },
    { "id": 1, "tasks": ["3.1"] },
    { "id": 2, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 3, "tasks": ["6"] },
    { "id": 4, "tasks": ["7.1", "7.2"] },
    { "id": 5, "tasks": ["8"] }
  ]
}
```
