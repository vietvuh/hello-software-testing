# Design Document

## Overview

TK-33 turns the target files in `playwright/design/tech.md` and `design.md` into real files. The content is already specified there, so this design lists which files are created, the few decisions the documents leave open, and how each requirement is verified. No test is written; TK-35 adds the first one.

Scope is `playwright/` and `docs/`. Nothing in `backend/`, `frontend/` or the repository root changes.

## Architecture

```mermaid
flowchart LR
    C[playwright.config.ts] -->|reads| E[src/config/env.ts]
    C -->|imports paths| P[src/auth/auth.paths.ts]
    E -->|loads| D[.env via dotenv, optional]
    C -->|five projects| T[tests/setup, tests/api, tests/e2e]
```

The config imports the environment module and the auth paths, which is why `auth.paths.ts` is created now. The five projects point at folders that stay empty until later tasks.

## Components and Interfaces

| File | Content | Requirements |
| --- | --- | --- |
| `package.json`, `package-lock.json` | Private package, `engines.node`, scripts from `tech.md` plus `typecheck`; dev dependencies `@playwright/test`, `typescript`, `@types/node`, `dotenv` | 1.1 to 1.5 |
| `.nvmrc` | `26` | 1.1 |
| `tsconfig.json` | Exactly as in `tech.md` | 2.1 |
| `playwright.config.ts` | Exactly as in `tech.md` | 3.1 to 3.4 |
| `src/config/env.ts` | Lazy getters from `design.md` | 4.1 to 4.4 |
| `src/auth/auth.paths.ts` | `STORAGE_STATE`, `TOKENS_FILE` (needed by the config import) | 4.6 |
| `.env.example` | Placeholders from `tech.md` | 4.5 |
| `.gitignore` | `node_modules/`, `.auth/`, `.env`, `test-results/`, `playwright-report/`, `results/` | 5.1 to 5.3 |
| `.gitkeep` in each empty folder | Keeps the layout in git | 6.1, 6.2 |

`src/auth/token.store.ts` is not created. Only the setup spec and the API fixture use it, and those belong to later tasks.

## Decisions

1. **Module type.** `"type": "module"` is set so `eslint.config.mjs` (TK-34) and `playwright.config.ts` agree on ES modules. Imports in `src/` and `tests/` follow the extensionless style shown in `design.md`, which `moduleResolution: bundler` accepts and Playwright's own TypeScript loader resolves. This is verified by running `--list`, not assumed.
2. **Dependencies.** Only the four listed. `zod` is optional in `tech.md` and not needed yet.
3. **Versions.** Exact versions are fixed by the lockfile. The task takes the current stable `@playwright/test` 1.x and TypeScript 5.x at install time and records them in the TK_33_Document.
4. **Browsers.** `npm ci` does not download browsers, and `--list` does not need them. `npx playwright install chromium` is documented in the README as a step before the first E2E run, and is not part of this task's checks.
5. **Empty suite and `--list`.** Playwright exits with an error when it finds no tests. Task 5 tries `npx playwright test --list --pass-with-no-tests` first. If that flag combination works, the README documents it as the check for a bare scaffold. If it does not, the README documents that "No tests found" with a loaded configuration is the expected result until TK-35, and the TK_33_Document says so. A real configuration error must still fail with a different message and a non-zero exit code (Requirement 7.2), which the verification proves by breaking the config on purpose and restoring it.
6. **Node version.** The target is Node 26 LTS (DEC-18). The machine used for development may have an older Node. `engines` produces only a warning with default npm settings, so the install still runs. The TK_33_Document records which Node version ran the checks, and the Node 26 run is a CI or reviewer check.
7. **README and design documents.** The "not scaffolded yet" notes in `tech.md` and `design.md` are replaced by a short list of what is still missing: lint and format (TK-34), the health client and first test (TK-35), the setup spec and secured tests.

## Data Models

| Name | Shape | Source |
| --- | --- | --- |
| `env` | Object of getters: `appBaseUrl`, `apiBaseUrl` (string, with defaults); `tokenUrl`, `clientId`, `username`, `password` (string, throws when the variable is missing) | `design.md` "src/config/env.ts" |
| `STORAGE_STATE`, `TOKENS_FILE` | String constants, `.auth/user.json` and `.auth/tokens.json` | `design.md` "src/auth" |
| Environment variables | `APP_BASE_URL`, `API_BASE_URL`, `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_TEST_USERNAME`, `AUTH0_TEST_PASSWORD` | `tech.md` |

## Error Handling

- A missing secured variable throws `Missing environment variable: <NAME>` when read, never at import time.
- A broken configuration makes Playwright exit non-zero with the loader's message (Requirement 7.2).

## Testing Strategy

The checks below are scripted commands, run once during the task.

| Check | How | Requirement |
| --- | --- | --- |
| V1 install | `npm ci` in a clean copy of `playwright/` (no `node_modules`); `git diff --exit-code package-lock.json` | 1.4 |
| V2 types | `npm run typecheck` | 2.2 |
| V3 projects | `npx playwright test --list` plus a read of the resolved config (`npx playwright test --list --reporter=json` or a short Node script) shows the five projects and dependencies | 3.1, 3.2, 3.5 |
| V4 defaults | Run with no `.env`: `env.appBaseUrl` and `env.apiBaseUrl` return the defaults; setting each variable overrides it; reading `clientId` without a value throws with the variable name | 4.1 to 4.4 |
| V5 git | Create `.env`, `.auth/tokens.json`, `playwright-report/index.html`, then `git status --short playwright/` and `git check-ignore -v` for each; `.env.example` is not ignored | 5.1 to 5.3 |
| V6 layout | `find playwright -type d` against the list in Requirement 6.1; no extra files from other tasks | 6.1 to 6.3 |
| V7 empty suite | Run the chosen command; then break the config temporarily and confirm a non-zero exit and a different message | 7.1, 7.2 |

The checks are scripted commands, not unit tests, because the scaffold holds configuration and no logic beyond the three `env` getters. The Env_Module checks run through a short throwaway Node or `tsx`-free script using Playwright's own TypeScript loader (for example a temporary spec removed afterwards), so no extra dependency is added.

## Correctness notes

Property-based testing does not apply: the task adds configuration and a short module with no input space worth generating. The `env` behaviour is covered by the example checks in V4.

## Risks

| Risk | Handling |
| --- | --- |
| Newer Playwright or Node behaves differently from the examples in `tech.md` (`module: preserve`, `projectService`) | Run V1 to V3. Where the document is wrong, fix the code and update `tech.md` in the same change |
| `.gitignore` entry `.env` in the repo root already ignores `.env` everywhere | Keep the entry in `playwright/.gitignore` anyway, so the folder is self-contained |
| Lockfile differs between npm versions | Record the npm version in the TK_33_Document |
