# Requirements Document

## Introduction

TK-34 is the third task of FT-14 (Playwright project initialization and layout). It adds lint, formatting and type-check tooling to the Playwright project scaffolded by TK-33, as described in `playwright/design/tech.md#lint` and `#code-formatting`: ESLint 9 flat config with type-aware `typescript-eslint` and `eslint-plugin-playwright`, Prettier, `.editorconfig`, and one `npm run check` command that fails on a missing `await` on an `expect`, a type error or unformatted code (REQ-TST-09).

Out of scope, because other tasks own them: the health client, fixtures and the first test, `TC-HEALTH-04` (TK-35); the browser login setup and secured tests; a CI workflow that runs `npm run check` (planned with the Playwright CI work). TK-33 is a dependency and is assumed done.

Scope is `playwright/` and `docs/` only (AGENTS.md "Scope of work"). The scaffold currently has only the `typecheck` script, no ESLint, no Prettier and no `.editorconfig`.

Known risk: the installed `typescript` is 7.0.2, while the current `typescript-eslint` (8.75.0) declares the peer range `>=4.8.4 <6.1.0`. Type-aware linting needs the TypeScript compiler API, so Requirement 6 makes the compatibility check and its outcome an explicit deliverable.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-34-playwright-lint-format.md`, `docs/requirements/testing.md` (REQ-TST-09), `playwright/design/tech.md`, `playwright/design/design.md`, `AGENTS.md`.

## Glossary

- **Playwright_Project**: The folder `playwright/` at the repository root.
- **Lint_Config**: The file `playwright/eslint.config.mjs`.
- **Prettier_Config**: The file `playwright/.prettierrc`.
- **Editor_Config**: The file `playwright/.editorconfig`.
- **Check_Command**: The command `npm run check` run in the Playwright_Project.
- **Clean_Project**: The Playwright_Project with no deliberately introduced problem.
- **Spec_File**: A `*.spec.ts` file under `tests/`.
- **Floating_Expect**: An `expect(...)` call on a web-first (async) matcher whose promise is not awaited.
- **TK_34_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-34-playwright-lint-format.md`.

## Requirements

### Requirement 1: Check command

**User Story:** As a developer, I want one command that runs every static check, so that I run the same gate as CI before opening a pull request.

#### Acceptance Criteria

1. THE `package.json` file SHALL define the scripts `lint`, `lint:fix`, `format`, `format:check` and `check` exactly as in `tech.md`, and keep `typecheck`.
2. WHEN the Check_Command runs, THE Playwright_Project SHALL run `format:check`, then `lint`, then `typecheck`.
3. IF one of the three steps fails, THEN THE Check_Command SHALL exit with a non-zero code.
4. THE `lint` script SHALL pass `--max-warnings=0`, so that a warning fails the check.
5. WHEN the Check_Command runs on the Clean_Project, THE Check_Command SHALL exit with code 0 and print no warning.

### Requirement 2: ESLint flat configuration

**User Story:** As a student reading the code, I want strict, type-aware lint rules, so that common mistakes are caught before a test run.

#### Acceptance Criteria

1. THE Lint_Config SHALL be an ESLint 9 flat config in `eslint.config.mjs` that applies `@eslint/js` recommended rules and the `typescript-eslint` `strictTypeChecked` rule set.
2. THE Lint_Config SHALL enable type-aware parsing with `projectService` and `tsconfigRootDir` set to the Playwright_Project folder.
3. THE Lint_Config SHALL apply the `eslint-plugin-playwright` `flat/recommended` rules to `tests/**/*.ts` only.
4. THE Lint_Config SHALL turn off type-aware rules for `**/*.mjs` files.
5. THE Lint_Config SHALL ignore `playwright-report/`, `test-results/`, `results/` and `.auth/`.
6. THE Lint_Config SHALL allow object patterns as parameters in the `no-empty-pattern` rule, with a comment saying why, because Playwright fixtures are written `async ({}, use) => ...`.
7. THE Lint_Config SHALL end with `eslint-config-prettier`, so that no lint rule conflicts with Prettier.
8. THE Lint_Config SHALL contain a comment for every rule that it disables or relaxes.

### Requirement 3: Prettier and EditorConfig

**User Story:** As a maintainer, I want one code style in every editor, so that diffs show only real changes.

#### Acceptance Criteria

1. THE Prettier_Config SHALL contain `singleQuote: true`, `trailingComma: "all"`, `printWidth: 100`, `tabWidth: 2` and `endOfLine: "lf"`.
2. THE Editor_Config SHALL set `root = true`, UTF-8 charset, LF line endings, 2-space indentation, a final newline and trimmed trailing whitespace.
3. THE Playwright_Project SHALL contain a `.prettierignore` file that excludes `node_modules/`, `playwright-report/`, `test-results/`, `results/`, `.auth/` and `package-lock.json`.
4. WHEN `npm run format:check` runs on the Clean_Project, THE Prettier command SHALL report that all matched files use the Prettier code style.
5. THE `format` script SHALL rewrite unformatted files so that a following `format:check` passes.

### Requirement 4: Dependencies

**User Story:** As a student, I want few dependencies, so that I can understand the tooling.

#### Acceptance Criteria

1. THE `package.json` file SHALL add as `devDependencies` only `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-playwright`, `eslint-config-prettier` and `prettier`.
2. THE `eslint` dependency SHALL be version 9 (ESLint 9 flat config, per `tech.md`).
3. WHEN `npm ci` runs in a fresh clone, THE Playwright_Project SHALL install without error and without changing `package-lock.json`.
4. THE `package-lock.json` file SHALL be updated and committed in the same change.
5. THE change SHALL not add a runtime `dependency`.

### Requirement 5: Problems are caught

**User Story:** As a reviewer, I want the check to fail on the problems that make Playwright tests flaky or wrong, so that they never reach `main`.

#### Acceptance Criteria

1. WHEN a Spec_File contains a Floating_Expect, THE Check_Command SHALL fail and the failing step SHALL be `lint`.
2. WHEN a Spec_File contains a type error, THE Check_Command SHALL fail and the failing step SHALL be `typecheck`, or `lint` when a type-aware rule reports it first.
3. WHEN a Spec_File is not formatted according to the Prettier_Config, THE Check_Command SHALL fail and the failing step SHALL be `format:check`.
4. WHEN the introduced problem is removed, THE Check_Command SHALL exit with code 0 again.
5. THE verification of Requirements 5.1 to 5.3 SHALL use a temporary Spec_File that is deleted afterwards and not committed.

### Requirement 6: TypeScript 7 compatibility

**User Story:** As a developer, I want type-aware lint that works with the installed TypeScript, so that `npm run check` does not fail for tooling reasons.

#### Acceptance Criteria

1. BEFORE the lint tooling is finalised, THE developer SHALL check whether the chosen `typescript-eslint` version can run type-aware rules with the installed `typescript` 7.0.2, and record the result.
2. IF `typescript-eslint` cannot run type-aware rules with `typescript` 7.0.2, THEN THE Playwright_Project SHALL use a TypeScript version that `typescript-eslint` supports for linting, and THE `tsc` command used by `typecheck` SHALL keep passing.
3. THE chosen approach, the versions and the reason SHALL be recorded in `playwright/design/tech.md` and in the TK_34_Document.
4. IF `npm install` reports a peer dependency conflict, THEN THE Playwright_Project SHALL resolve it by version selection and SHALL NOT use `--force` or `--legacy-peer-deps`.
5. WHEN `npm run lint` runs, THE Lint command SHALL print no TypeScript version support warning.

### Requirement 7: Existing code passes

**User Story:** As a maintainer, I want the TK-33 scaffold to satisfy the new rules, so that the first run is green.

#### Acceptance Criteria

1. WHEN the Check_Command runs, THE Playwright_Project SHALL pass for `playwright.config.ts`, `src/config/env.ts`, `src/auth/auth.paths.ts` and the config files.
2. IF a lint or format finding appears in existing files, THEN THE fix SHALL change the code or formatting and SHALL NOT disable the rule globally.
3. WHERE a rule must be disabled for one line, THE comment on that line SHALL state the reason.
4. THE change SHALL keep `npx playwright test --list --pass-with-no-tests` exiting with code 0.
5. THE change SHALL NOT add a client, fixture, Page Object, setup spec or committed Spec_File.

### Requirement 8: Documentation and traceability

**User Story:** As a student, I want the design documents to match the code, so that I can trust them.

#### Acceptance Criteria

1. THE `playwright/design/tech.md` and `playwright/design/design.md` files SHALL no longer list TK-34 as missing, and SHALL describe the files and scripts that now exist.
2. THE `playwright/README.md` file SHALL describe `npm run check`, `lint:fix` and `format`.
3. WHEN the check is verified, THE TK_34_Document SHALL record one verification row per acceptance scenario (clean project, missing await, type error, unformatted code) and set its status to `Done`, and the TK-34 row in the FT-14 feature file SHALL match.
4. THE docs and files changed SHALL stay inside `playwright/` and `docs/`.
5. THE requirement REQ-TST-09 SHALL remain listed as covered by the TK_34_Document.
