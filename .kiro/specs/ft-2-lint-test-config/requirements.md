# Requirements Document

## Introduction

This spec covers TK-13 (Formatting, lint and Git hooks), TK-14 (Unit and component test
setup) and TK-15 (Load runtime configuration from /config.json) of FT-2 Frontend
application layout. It builds on the scaffold from TK-11 and TK-12. Task sources:
`docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-13..15`.

Decision: `frontend/public/config.json` holds environment-specific values and is **not
committed**. The committed template is `frontend/public/config.json.tmp`. Developers copy
it to `config.json` and edit it. The `config.json` file already exists locally, and
`.gitignore` and `config.json.tmp` are already in place; this spec verifies them.

## Glossary

- **Frontend_Project**: the application in `frontend/`.
- **Package_Manifest**: `frontend/package.json`.
- **Config_File**: `frontend/public/config.json`, served as `/config.json`, git-ignored.
- **Config_Template**: `frontend/public/config.json.tmp`, committed, placeholders only.
- **Config_Loader**: `src/config/loadConfig.ts`.
- **Config_Schema**: the Zod schema in `src/config/schema.ts` and its `AppConfig` type.
- **Config_Provider**: `ConfigProvider` and `useConfig()` in `src/config/ConfigContext.tsx`.
- **Error_Screen**: the "Configuration error" screen shown when the config cannot be used.
- **Pre_Commit_Hook**: the Husky hook that runs lint-staged.
- **Test_Runner**: Vitest started by `pnpm test` (watch) and `pnpm test:ci` (once, with coverage).
- **MSW_Server**: the Mock Service Worker server in `src/test/mocks/server.ts`.
- **Exact_Version**: a version string without `^` or `~`, recorded in the Pinned versions table of `frontend/design/tech.md`.

## Requirements

### Requirement 1: Formatting rules (TK-13)

**User Story:** As a developer, I want one enforced code style, so that diffs stay small and reviews focus on behaviour.

#### Acceptance Criteria

1. THE Frontend_Project SHALL contain `.prettierrc.json` with LF line endings, 2-space indentation, single quotes, trailing commas and print width 100.
2. THE Frontend_Project SHALL contain `.prettierignore` and `.editorconfig` consistent with the Prettier rules.
3. THE repository root SHALL contain `.gitattributes` with `* text=auto eol=lf` and binary file types, extending the file if the backend task already created it.
4. WHEN `pnpm format:check` runs on conforming files, THE command SHALL exit 0.
5. IF a file has CRLF line endings or tab indentation, THEN `pnpm format:check` SHALL exit non-zero.
6. THE `format` script SHALL write fixes and THE `format:check` script SHALL only check.

### Requirement 2: Lint rules (TK-13)

**User Story:** As a developer, I want strict lint including accessibility, so that defects and inaccessible markup are caught before review.

#### Acceptance Criteria

1. THE Frontend_Project SHALL use an ESLint 9 flat config combining `@eslint/js`, typescript-eslint `strictTypeChecked` and `stylisticTypeChecked`, react-hooks, react-refresh, jsx-a11y and import rules, with `eslint-config-prettier` last.
2. WHEN `pnpm lint --max-warnings=0` runs on the current code, THE command SHALL exit 0.
3. IF a `<button>` has no accessible name, THEN ESLint SHALL report a jsx-a11y error.
4. THE `lint:fix` script SHALL apply ESLint autofixes.
5. THE Package_Manifest SHALL replace the `lint`, `lint:fix`, `format` and `format:check` stub scripts with working commands.
6. THE Package_Manifest SHALL list every new tool with an Exact_Version, and THE Pinned versions table SHALL list the same version.

### Requirement 3: Git hooks (TK-13)

**User Story:** As a developer, I want staged files fixed on commit, so that style problems never reach the repository.

#### Acceptance Criteria

1. THE Frontend_Project SHALL contain Husky hooks in `frontend/.husky`, installed by a `prepare` script that works when git runs from the repository root.
2. THE Pre_Commit_Hook SHALL run lint-staged on staged frontend files.
3. THE lint-staged configuration SHALL run `eslint --fix` and `prettier --write` on staged files.
4. WHEN a commit contains a staged file with an ESLint-fixable error, THE Pre_Commit_Hook SHALL fix and format it before the commit is created.
5. IF installing in CI or Docker where `.git` is absent, THEN the `prepare` script SHALL NOT fail the install.

### Requirement 4: Test runner (TK-14)

**User Story:** As a developer, I want a one-command unit and component test run with coverage, so that CI can gate pull requests.

#### Acceptance Criteria

1. THE Frontend_Project SHALL contain `vitest.config.ts` merged with the Vite config, using the `jsdom` environment, `globals` and a setup file.
2. THE `test` script SHALL start the Test_Runner in watch mode and THE `test:ci` script SHALL run all `*.test.ts(x)` files once.
3. WHEN `pnpm test:ci` runs, THE Test_Runner SHALL write coverage reports in `text`, `lcov` and `json-summary` formats using `@vitest/coverage-v8`.
4. IF coverage is below 80% for lines, statements or functions, or below 70% for branches, THEN `pnpm test:ci` SHALL exit non-zero.
5. THE Package_Manifest SHALL replace the `test` and `test:ci` stub scripts with working commands.
6. THE `coverage/` output SHALL remain git-ignored.

### Requirement 5: Test support code (TK-14)

**User Story:** As a developer, I want shared test setup and network mocks, so that tests are fast, offline and consistent.

#### Acceptance Criteria

1. THE file `src/test/setup.ts` SHALL register jest-dom matchers and start, reset and close the MSW_Server around the tests.
2. THE MSW_Server SHALL define handlers for `GET /config.json`, `GET /backend/v0/hello` and `GET /backend/v0/greeting`.
3. IF a test makes a request with no matching handler, THEN the MSW_Server SHALL fail the test (`onUnhandledRequest: 'error'`).
4. THE file `src/test/utils.tsx` SHALL export `renderWithProviders()` that wraps the Theme, Config_Provider, QueryClient and router, with Auth0 state stubbed. WHERE a provider's source task has not yet landed (theme, router, query client, Auth0), THE helper SHALL wrap what exists and be extended by that task.
5. THE test setup SHALL include at least one passing test that proves the MSW_Server answers a request and no real network call is made.

### Requirement 6: Config files and git handling (TK-15)

**User Story:** As a developer, I want environment values kept out of git, so that nobody commits tenant IDs by accident.

#### Acceptance Criteria

1. THE `.gitignore` SHALL ignore `public/config.json` and SHALL NOT ignore `public/config.json.tmp`.
2. THE Config_Template SHALL contain `backendUrl` and `idp.auth0` (`domain`, `clientId`, `audience`, `redirectUri`, `scope`) with placeholder values and no secrets.
3. THE Frontend_README SHALL tell developers to run `cp public/config.json.tmp public/config.json` before `pnpm dev`, and THE `frontend/design/` documents SHALL name the Config_Template.
4. IF Config_File is missing, THEN the app SHALL show the Error_Screen explaining that `config.json` must be created from `config.json.tmp`.
5. THE Config_File and Config_Template SHALL be valid against the Config_Schema (the template with placeholder values; `redirectUri` and `backendUrl` as URLs).

### Requirement 7: Load and validate configuration (TK-15)

**User Story:** As an operator, I want the app to read its settings at runtime, so that one build runs in any environment.

#### Acceptance Criteria

1. THE Config_Schema SHALL validate `backendUrl` as a URL and `idp.auth0` with non-empty `domain`, `clientId`, `audience`, `redirectUri` and `scope`, and SHALL export the `AppConfig` type.
2. THE Config_Loader SHALL request `/config.json` with `cache: 'no-store'` exactly once at start-up, before any page renders.
3. WHEN the config is valid, THE Config_Provider SHALL make it available through `useConfig()`.
4. IF `/config.json` returns a non-2xx status, is not valid JSON, lacks `backendUrl`, has a `backendUrl` that is not a URL, or lacks `idp.auth0.clientId`, THEN `main.tsx` SHALL render the Error_Screen titled "Configuration error" that states the problem.
5. THE app SHALL NOT render a blank page on any configuration failure.
6. WHEN a different `config.json` is served and the page reloads, THE app SHALL use the new values without a rebuild.
7. IF `useConfig()` is called outside a Config_Provider, THEN it SHALL throw a clear error.

### Requirement 8: Verification and documentation

**User Story:** As a maintainer, I want the new tooling proven and documented, so that students can follow the guide.

#### Acceptance Criteria

1. THE Test_Runner SHALL cover each "Bad config" example row from TK-15 and the "Valid config" scenario with MSW-backed unit tests.
2. WHEN all three tasks are complete, `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci`, `pnpm build` and `pnpm check:pins` SHALL all exit 0.
3. THE Frontend_README, `frontend/design/design.md` and `frontend/design/tech.md` SHALL describe the new scripts, hooks, test setup and config handling, and SHALL remove "works after TK-13/14/15" markers that are now true.
4. THE backlog status of TK-13, TK-14 and TK-15 SHALL be updated to `Done` when the work is verified.
5. THE work SHALL stay inside `frontend/`, apart from the root `.gitattributes` and `docs/epics-and-stories/` status updates.
