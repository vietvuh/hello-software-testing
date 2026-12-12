# Implementation Plan: TK-34 Playwright lint, format and type check

## Overview

Add ESLint, Prettier, EditorConfig and the `check` script to `playwright/`, resolve the TypeScript 7 versus `typescript-eslint` peer range by pinning TypeScript, fix any finding in the TK-33 files, verify the four scenarios with temporary spec files, then update the documents. Work stays in `playwright/` and `docs/`. CI is out of scope. No test is written, so there are no unit or property test tasks.

## Tasks

- [x] 1. Resolve TypeScript compatibility and install tooling
  - [x] 1.1 Check TypeScript 7.0.2 against `typescript-eslint` and record the result
    - Install `eslint@^9`, `@eslint/js@^9`, `typescript-eslint`, `eslint-plugin-playwright`, `eslint-config-prettier` and `prettier` as dev dependencies with `typescript` still at 7.0.2
    - Record the peer error or warning, and the outcome of one type-aware lint run if the install succeeds
    - Do not use `--force` or `--legacy-peer-deps`
    - _Requirements: 4.1, 4.2, 6.1, 6.4_
  - [x] 1.2 Pin `typescript` to `~6.0.3` and confirm the type check
    - Change the `typescript` dev dependency to `~6.0.3`, run `npm install`, commit `package-lock.json`
    - Run `npm run typecheck`; if TypeScript 6.0 rejects an option in `tsconfig.json`, adjust it and note the change
    - Confirm `npm install` reports no peer conflict; add no runtime dependency
    - Record the final versions, Node and npm versions
    - _Requirements: 4.4, 4.5, 6.2, 6.4_

- [x] 2. Create the lint and format configuration
  - [x] 2.1 Create `playwright/eslint.config.mjs`
    - Copy the config from `tech.md#lint`: `@eslint/js` recommended, `strictTypeChecked`, `projectService` with `tsconfigRootDir`, ignores, `no-empty-pattern` with a comment, `**/*.mjs` with `disableTypeChecked`, Playwright `flat/recommended` for `tests/**/*.ts`, `eslint-config-prettier` last
    - Use the config name the installed `eslint-plugin-playwright` exports; comment every relaxed rule
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_
  - [x] 2.2 Create `.prettierrc`, `.prettierignore` and `.editorconfig`
    - `.prettierrc` exactly as in `tech.md#code-formatting`
    - `.prettierignore` lists `node_modules/`, `playwright-report/`, `test-results/`, `results/`, `.auth/`, `package-lock.json`
    - `.editorconfig` with `root = true`, UTF-8, LF, 2-space indent, final newline, trimmed trailing whitespace
    - _Requirements: 3.1, 3.2, 3.3_
  - [x] 2.3 Add the scripts to `package.json`
    - `lint` (`eslint . --max-warnings=0`), `lint:fix`, `format`, `format:check`, `check` (`format:check`, then `lint`, then `typecheck`); keep `typecheck`
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 3. Make the existing scaffold pass
  - [x] 3.1 Run the checks and fix findings in the TK-33 files
    - Run `npm run format`, then `npm run lint` and `npm run typecheck`
    - Fix findings in `playwright.config.ts`, `src/config/env.ts`, `src/auth/auth.paths.ts` and the config files by changing the code; never disable a rule globally; a one-line disable needs a reason on the same line
    - Add no client, fixture, Page Object, setup spec or committed spec
    - _Requirements: 3.5, 7.1, 7.2, 7.3, 7.5_

- [x] 4. Verify the check command
  - [x] 4.1 Verify install and the clean project (V2, V3, V10)
    - In a clean copy without `node_modules`: `npm ci`, `git diff --exit-code package-lock.json`, `npm ls --depth=0` shows only the expected dev dependencies and no unmet peer
    - `npm run check` exits 0 with no warning and no TypeScript version warning; `npx playwright test --list --pass-with-no-tests` exits 0
    - _Requirements: 1.5, 3.4, 4.3, 4.4, 6.5, 7.4_
  - [x] 4.2 Verify the missing await scenario (V4)
    - Create the temporary `tests/api/public/tmp-check.spec.ts` with an `expect(...)` on a web-first matcher and no `await`
    - Confirm `npm run check` fails at `lint` with a non-zero code; record the rule names
    - _Requirements: 1.3, 5.1, 5.5_
  - [x] 4.3 Verify the type error scenario (V5)
    - Replace the content of the temporary spec with `const n: number = 'x';` in a valid test body
    - Confirm the failing step is `typecheck`, or `lint` when a type-aware rule reports first; record which
    - _Requirements: 1.3, 5.2, 5.5_
  - [x] 4.4 Verify the unformatted code scenario (V6, V8)
    - Replace the content of the temporary spec with valid code using double quotes and wrong indent
    - Confirm `npm run check` fails at `format:check`; run `npm run format` and confirm `format:check` passes
    - Confirm a lint warning also fails the run (`--max-warnings=0`), for example with a temporary warning-level finding
    - _Requirements: 1.3, 1.4, 3.5, 5.3, 5.5_
  - [x] 4.5 Verify recovery and configuration content (V7, V9)
    - Delete the temporary spec; confirm `npm run check` exits 0 and `git status` shows no spec file
    - Read `eslint.config.mjs`, `.prettierrc`, `.prettierignore` and `.editorconfig` against Requirements 2 and 3, including a comment on every relaxed rule
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 3.1, 3.2, 3.3, 5.4, 5.5_

- [x] 5. Checkpoint
  - Ensure all checks in task 4 pass, ask the user if questions arise

- [x] 6. Update documents and the backlog
  - [x] 6.1 Update `playwright/design/tech.md`, `design.md` and `playwright/README.md`
    - Remove TK-34 from the "missing" lists; describe the new files and scripts
    - `tech.md`: record the TypeScript decision (versions, the `~6.0.3` pin, reason, alternatives in short, lift condition) and the TypeScript version in the dependency list
    - README: `npm run check`, `lint:fix` and `format`
    - Fix any example in `tech.md` that the real run showed to be wrong
    - _Requirements: 6.3, 8.1, 8.2, 8.4_
  - [x] 6.2 Update the TK_34_Document and the FT-14 feature file
    - Record the TypeScript decision and the Node, npm and package versions
    - Add a `## Verification` table with one row per scenario: clean project, missing await, type error, unformatted code
    - Set status `Done` in the task file and in the TK-34 row of the FT-14 feature file; keep REQ-TST-09 listed as covered; leave "merged through a PR with green CI" unticked until the PR merges
    - _Requirements: 6.3, 8.3, 8.4, 8.5_

- [x] 7. Final check
  - Run `git status` and confirm changes are only under `playwright/` and `docs/`; confirm no temporary spec, secret or generated output is staged; run `npm run check` one last time
  - _Requirements: 1.5, 5.5, 7.5, 8.4_

## Notes

- No tasks are marked optional: configuring and verifying the tooling is the deliverable.
- A CI workflow for `npm run check`, TK-35 (health client, first test) and the login setup have their own tasks; do not start them here.
- The design has no Correctness Properties section, so there are no property test tasks.
- Task 1.1 only records the TypeScript 7 result; the pin in 1.2 is the decision unless 1.1 shows that TypeScript 7.0.2 works without a peer conflict or warning, in which case ask the user before keeping it.
- The development machine may run an older Node than 26; record the version used.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["4.2"] },
    { "id": 6, "tasks": ["4.3"] },
    { "id": 7, "tasks": ["4.4"] },
    { "id": 8, "tasks": ["4.5"] },
    { "id": 9, "tasks": ["5"] },
    { "id": 10, "tasks": ["6.1", "6.2"] },
    { "id": 11, "tasks": ["7"] }
  ]
}
```
