# Requirements Document

## Introduction

TK-33 is the second task of FT-14 (Playwright project initialization and layout). It creates the Playwright + TypeScript project in `playwright/` as described in `playwright/design/tech.md` and `playwright/design/design.md`: `package.json` with a lockfile, `.nvmrc`, strict `tsconfig.json`, `playwright.config.ts` with five projects, environment handling, `.gitignore` and the `src/` and `tests/` folder layout (REQ-TST-03, REQ-TST-04, REQ-CON-04).

Out of scope, because other tasks own them: ESLint, Prettier, `.editorconfig` and `npm run check` (TK-34); the health client, fixtures and the first test, `TC-HEALTH-04` (TK-35); the browser login setup and secured tests (they need FT-3, FT-8 and FT-13). TK-32 (design documents) is a dependency and is assumed done.

Scope is `playwright/` and `docs/` only (AGENTS.md "Scope of work"). Tests are never written from backend or frontend internals.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-33-scaffold-playwright-project.md`, `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-playwright-project-layout.md`, `playwright/design/tech.md`, `playwright/design/design.md`, `AGENTS.md`.

## Glossary

- **Playwright_Project**: The folder `playwright/` at the repository root (DEC-24).
- **Project_Config**: The file `playwright/playwright.config.ts`.
- **Env_Module**: The file `playwright/src/config/env.ts`.
- **Local_Stack**: Frontend at `http://localhost:5173` and backend at `http://localhost:8000`.
- **Run_Output**: `node_modules/`, `.auth/`, `test-results/`, `playwright-report/`, `results/` and `.env` inside the Playwright_Project.
- **TK_33_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-33-scaffold-playwright-project.md`.

## Requirements

### Requirement 1: Installable package

**User Story:** As a developer, I want a reproducible install, so that a fresh clone runs the same tests as CI.

#### Acceptance Criteria

1. THE Playwright_Project SHALL contain `package.json`, a committed `package-lock.json` and `.nvmrc` that pins Node 26 LTS.
2. THE `package.json` file SHALL declare `engines.node` for Node 26, `@playwright/test`, `typescript`, `@types/node` and `dotenv` as dependencies, and no other runtime dependency (`zod` is added only when a task needs it).
3. THE `package.json` file SHALL define the scripts `test`, `test:api`, `test:api:public`, `test:e2e`, `test:e2e:public` and `report` exactly as in `tech.md`, plus `typecheck`.
4. WHEN `npm ci` runs in a fresh clone, THE Playwright_Project SHALL install without error and without changing `package-lock.json`.
5. THE `package.json` file SHALL be marked `"private": true` and `"type"` SHALL be set so the config and shared code load as TypeScript modules.

### Requirement 2: Strict TypeScript

**User Story:** As a student reading the code, I want strict typing, so that mistakes show up before a run.

#### Acceptance Criteria

1. THE `tsconfig.json` file SHALL match the compiler options in `tech.md`, including `"strict": true`, and include `playwright.config.ts`, `src` and `tests`.
2. WHEN `npm run typecheck` runs, THE Playwright_Project SHALL report no error.

### Requirement 3: Five Playwright projects

**User Story:** As a tester, I want the folder to decide whether a test needs credentials, so that public tests never trigger a login.

#### Acceptance Criteria

1. THE Project_Config SHALL define the projects `setup`, `api-public`, `api-auth`, `e2e-public` and `e2e-auth` with the test directories, `use` options and `dependencies` listed in `tech.md`.
2. THE `api-auth` and `e2e-auth` projects SHALL depend on `setup`; the `api-public` and `e2e-public` projects SHALL have no dependency.
3. THE `setup` project SHALL set `trace` and `screenshot` to `off`.
4. THE Project_Config SHALL use the reporters `list`, `html` (not opened) and `junit` to `results/junit.xml`, `forbidOnly` in CI, and two retries only in CI.
5. WHEN `npx playwright test --list` runs, THE Project_Config SHALL load without error.
6. WHERE no spec file exists yet, THE Playwright_Project SHALL still let the list command succeed (see Requirement 7 for the chosen approach).

### Requirement 4: Environment handling

**User Story:** As a developer, I want sensible defaults, so that public tests run with no `.env` file.

#### Acceptance Criteria

1. WHEN no `.env` file exists, THE Env_Module SHALL return `http://localhost:5173` for `appBaseUrl` and `http://localhost:8000` for `apiBaseUrl`.
2. WHEN `APP_BASE_URL` or `API_BASE_URL` is set, THE Env_Module SHALL return that value.
3. WHEN `tokenUrl`, `clientId`, `username` or `password` is read and its variable is missing or empty, THE Env_Module SHALL throw an error naming the variable.
4. WHILE no secured value is read, THE Env_Module SHALL not throw, so public runs need no Auth0 settings.
5. THE Playwright_Project SHALL contain `.env.example` with the placeholders from `tech.md` and no real value.
6. THE `src/auth/auth.paths.ts` file SHALL export `STORAGE_STATE` (`.auth/user.json`) and `TOKENS_FILE` (`.auth/tokens.json`), because the Project_Config imports them.

### Requirement 5: Secrets and output stay out of git

**User Story:** As a maintainer, I want credentials and reports ignored, so that nothing sensitive is committed.

#### Acceptance Criteria

1. THE `playwright/.gitignore` file SHALL list `node_modules/`, `.auth/`, `.env`, `test-results/`, `playwright-report/` and `results/`.
2. WHEN `.env`, `.auth/tokens.json` and a report exist in the Playwright_Project, THE `git status` command SHALL list none of them.
3. THE `.env.example` file SHALL NOT be ignored.

### Requirement 6: Folder layout

**User Story:** As a developer adding tests, I want the agreed folders to exist, so that I know where each file goes.

#### Acceptance Criteria

1. THE Playwright_Project SHALL contain the folders `src/config`, `src/auth`, `src/api/clients`, `src/ui/pages`, `src/ui/components`, `src/fixtures`, `tests/setup`, `tests/api/public`, `tests/api/secured`, `tests/e2e/public`, `tests/e2e/secured` and `test-data`, as shown in "Project layout" in `design.md`.
2. THE empty folders SHALL be kept in git with a `.gitkeep` file.
3. THE scaffold SHALL NOT add files that belong to other tasks: no client, fixture, Page Object, setup spec or spec file, and no lint or format configuration.

### Requirement 7: Empty suite does not break the list command

**User Story:** As a developer, I want `npx playwright test --list` to succeed on the bare scaffold, so that I can tell the configuration loads.

#### Acceptance Criteria

1. WHEN `npx playwright test --list` runs with no spec file, THE Playwright_Project SHALL give a result that distinguishes "configuration loaded, no tests yet" from a configuration error.
2. IF a configuration error occurs, THEN THE command SHALL fail with a non-zero exit code and a message naming the cause.
3. THE chosen approach SHALL be recorded in `playwright/README.md` or `tech.md`, and in the TK_33_Document.

### Requirement 8: Documentation and traceability

**User Story:** As a student, I want the design documents to match the code, so that I can trust them.

#### Acceptance Criteria

1. THE `playwright/design/tech.md` and `design.md` files SHALL no longer say the suite is not scaffolded, and SHALL state what is still missing (TK-34, TK-35, setup spec).
2. THE `playwright/README.md` file SHALL describe install and the list command, with `.env` optional.
3. WHEN the scaffold is verified, THE TK_33_Document SHALL record one verification row per acceptance scenario and set its status to `Done`, and the TK-33 row in the FT-14 feature file SHALL match.
4. THE docs and files changed SHALL stay inside `playwright/` and `docs/`.
