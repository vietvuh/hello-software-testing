# Design Document

## Overview

TK-34 adds lint, formatting and one `npm run check` command to the Playwright project scaffolded by TK-33. The target content is already specified in `playwright/design/tech.md#lint` and `#code-formatting`, so this design lists the files and scripts that are added, the one decision the documents leave open (the TypeScript version, Requirement 6), and how each requirement is verified. No test, client, fixture or Page Object is added.

Scope is `playwright/` and `docs/`. Nothing in `backend/`, `frontend/`, the repository root or `.github/` changes. A CI workflow that runs `npm run check` is out of scope.

## Architecture

```mermaid
flowchart LR
    K[npm run check] --> F[format:check<br/>prettier --check .]
    F --> L[lint<br/>eslint . --max-warnings=0]
    L --> T[typecheck<br/>tsc --noEmit]
    L -->|type-aware rules| TS[typescript compiler API]
    T --> TS
    F -->|reads| PC[.prettierrc, .prettierignore, .editorconfig]
    L -->|reads| EC[eslint.config.mjs]
```

`check` chains the three steps with `&&`, so the first failure stops the run and returns a non-zero code. Both `lint` (through `typescript-eslint`) and `typecheck` use the same `typescript` package, which is why its version matters.

## Components and Interfaces

| File | Content | Requirements |
| --- | --- | --- |
| `package.json`, `package-lock.json` | Scripts `lint`, `lint:fix`, `format`, `format:check`, `check` added next to `typecheck`; six new dev dependencies; `typescript` version changed per Decision 1 | 1.1 to 1.5, 4.1 to 4.5, 6.2 |
| `eslint.config.mjs` | The config from `tech.md#lint`, each relaxed rule with a comment | 2.1 to 2.8 |
| `.prettierrc` | Exactly as in `tech.md#code-formatting` | 3.1 |
| `.prettierignore` | `node_modules/`, `playwright-report/`, `test-results/`, `results/`, `.auth/`, `package-lock.json` | 3.3 |
| `.editorconfig` | `root = true`, `charset = utf-8`, `end_of_line = lf`, `indent_style = space`, `indent_size = 2`, `insert_final_newline = true`, `trim_trailing_whitespace = true` | 3.2 |
| Existing TK-33 files | Reformatted or fixed only where the new checks report a finding | 7.1 to 7.3 |

Scripts:

| Script | Command |
| --- | --- |
| `lint` | `eslint . --max-warnings=0` |
| `lint:fix` | `eslint . --fix` |
| `format` | `prettier --write .` |
| `format:check` | `prettier --check .` |
| `check` | `npm run format:check && npm run lint && npm run typecheck` |

The script strings are copied from `tech.md`; if `tech.md` differs, `tech.md` is the source and this table is corrected in the same change.

Dev dependencies added: `eslint` (`^9`), `@eslint/js` (`^9`, same major as `eslint`), `typescript-eslint`, `eslint-plugin-playwright`, `eslint-config-prettier`, `prettier`. Nothing else, and no runtime dependency.

## Decisions

### Decision 1: TypeScript version (Requirement 6)

Facts checked with `npm view` on the current registry:

| Package | Current value |
| --- | --- |
| `typescript-eslint` latest | 8.75.0, peer `typescript: >=4.8.4 <6.1.0`, peer `eslint: ^8.57.0 || ^9.0.0 || ^10.0.0` |
| `typescript` latest | 7.0.2 (also 7.1.0-beta, 7.1.1-rc, 7.2.0 dev builds); 6.0.3 is the newest 6.0.x; 5.9.3 the newest 5.9.x |
| `typescript-eslint` dist-tags | `latest` 8.75.0, `canary` 8.75.1-alpha.12, `rc-v8` 8.0.0-alpha.62; none declares TypeScript 7 support |
| `eslint` | latest 10.17.0; newest 9.x is 9.39.5 |

`typescript-eslint` type-aware rules call the TypeScript compiler API (`import 'typescript'`) in process. TypeScript 7 is the native (Go) compiler and does not offer that JavaScript API in the same form, and the declared peer range excludes it. So the installed `typescript` 7.0.2 is outside the supported range, and type-aware linting with it is not supported. Requirement 6.1 still requires the check to be run and recorded, so task 1 first runs `npm install` with TypeScript 7.0.2 and the candidate lint packages, and records the peer error or warning and, if it installs, the first type-aware lint result.

**Chosen approach: pin `typescript` to `~6.0.3`** (range `>=6.0.3 <6.1.0`), which satisfies the peer range `>=4.8.4 <6.1.0` of `typescript-eslint` 8.75.0 and is the newest release inside that range. `tsc --noEmit` for `typecheck` runs on the same version.

Reasoning:

- It resolves the peer conflict by version selection, as Requirement 6.4 requires, with no `--force`, no `--legacy-peer-deps` and no `overrides`.
- `npm ci` stays clean and the lint run prints no "unsupported TypeScript version" warning (Requirement 6.5).
- The scaffold's `tsconfig.json` (`module: preserve`, `moduleResolution: bundler`, `strict`, `types: ["node"]`) is valid on TypeScript 6.0. Task 1 confirms that `npm run typecheck` still passes; if TypeScript 6.0 reports a deprecation or a new error for an option, the option is adjusted in `tsconfig.json` and `tech.md` is updated.
- Playwright transforms TypeScript with its own loader, not with the installed `typescript`, so the test runner is not affected by the version.
- Tilde rather than caret: a caret range on 6.x would allow 6.1 once it is released, which leaves the peer range.

Alternatives considered:

| Alternative | Why not chosen |
| --- | --- |
| Keep TypeScript 7.0.2 and pass `--legacy-peer-deps` or `--force` | Forbidden by Requirement 6.4; hides a real incompatibility |
| Keep TypeScript 7.0.2 and add `overrides` for `typescript-eslint`'s peer | Same effect as forcing; type-aware rules may crash or misreport |
| Keep TypeScript 7.0.2 for `tsc` and install a second TypeScript (npm alias, for example `typescript-lint`) for ESLint | `typescript-eslint` imports `typescript` by name, so the alias needs an override or loader trick; two compilers could disagree on errors and confuse students |
| Pin TypeScript 5.9.x | Supported, but older than needed; 6.0.x is also supported and closer to what the project would move to |
| Use `typescript-eslint` canary (`8.75.1-alpha.x`) | Unreleased code in a teaching repository; not shown to support TypeScript 7 either |
| Lint without type-aware rules (`strict`, not `strictTypeChecked`) | Cannot detect a Floating_Expect through `no-floating-promises`; `eslint-plugin-playwright` has its own `missing-playwright-await` rule, but `tech.md` and REQ-TST-09 specify type-aware linting |

When `typescript-eslint` releases a version that supports TypeScript 7, the pin can be lifted by a later task. The TK_34_Document and `tech.md` say so.

### Decision 2: ESLint major version

ESLint 10 is the newest release and `typescript-eslint` 8.75.0 accepts it, but Requirement 4.2 and `tech.md` specify ESLint 9. Use `eslint@^9` and `@eslint/js@^9` (9.39.5 at the time of writing). No flat-config API used here differs between 9 and 10.

### Decision 3: Fixing existing files

Where a check reports a finding in the TK-33 files, the fix changes the code or its formatting. A rule is never disabled globally. Prettier is expected to reformat some files (for example the long `projects` array in `playwright.config.ts`); that is run once with `npm run format` and reviewed in the diff. A one-line `eslint-disable-next-line` is allowed only with a reason on the same line (Requirement 7.3).

### Decision 4: `.mjs` and config files in type-aware linting

`eslint.config.mjs` is not part of `tsconfig.json`'s `include`, so `projectService` cannot type it. The `**/*.mjs` block applies `disableTypeChecked`, as in `tech.md`. `playwright.config.ts` is in `include` and is linted with type information. If `projectService` reports that another config file (for example a future `*.config.ts`) is outside the project, it is added to `include` rather than excluded from lint.

### Decision 5: `package.json` formatting

`package-lock.json` is ignored by Prettier (Requirement 3.3). `package.json` is formatted by Prettier, so the install step that edits it can leave it unformatted; `npm run format` is run after the last `npm install`.

## Data Models

| Name | Shape | Source |
| --- | --- | --- |
| Check outcome | Process exit code of each script (0 = pass) and the name of the failing step | Requirements 1, 5 |
| Verification record | Table in the TK_34_Document: scenario, how produced, failing step, exit code, result | Requirement 8.3 |
| TypeScript decision record | Versions, command output summary, chosen pin, reason, lift condition; in `tech.md` and the TK_34_Document | Requirement 6.3 |

## Error Handling

The tools report their own errors; the design adds no code. What matters is where each failure is reported:

| Problem | Step that fails | Typical message |
| --- | --- | --- |
| Floating_Expect (`expect(page).toHaveTitle('x')` without `await`) | `lint` | `playwright/missing-playwright-await` and `@typescript-eslint/no-floating-promises` |
| Type error (`const n: number = 'x'`) | `lint` or `typecheck` | TS2322 from `tsc`, or a type-aware rule first |
| Unformatted code (double quotes, wrong indent) | `format:check` | `Code style issues found in the above file` |
| Peer conflict at install | `npm install` | `ERESOLVE`; fixed by version selection (Decision 1) |

## Testing Strategy

This task adds configuration and no logic, so property-based testing does not apply (no input space worth generating). The checks are scripted commands, run once during the task. Temporary Spec_Files go under `tests/api/public/`, are named `tmp-check.spec.ts`, and are deleted after each scenario (Requirement 5.5).

| Check | How | Requirement |
| --- | --- | --- |
| V1 TypeScript compatibility | Before pinning: install the lint packages with `typescript@7.0.2`, record the peer result and a type-aware lint run on one file; then pin `typescript@~6.0.3` and repeat | 6.1, 6.2, 6.4 |
| V2 install | `npm ci` in a clean copy without `node_modules`; `git diff --exit-code package-lock.json`; `npm ls --depth=0` shows only the expected dev dependencies and no `UNMET PEER` | 4.1 to 4.5, 6.4 |
| V3 clean project | `npm run check`; exit code 0, no warning in the output; `npm run lint` output has no TypeScript version warning | 1.2, 1.5, 6.5, 7.1 |
| V4 missing await | Temporary spec with `expect(page).toHaveTitle('x')` and no `await`; `npm run check` fails at `lint` (format and types pass first) | 5.1 |
| V5 type error | Temporary spec with `const n: number = 'x';`; failing step `typecheck`, or `lint` when a type-aware rule reports it first | 5.2 |
| V6 unformatted code | Temporary spec with double quotes; `npm run check` fails at `format:check`; `npm run format` repairs it and `format:check` passes | 3.5, 5.3 |
| V7 recovery | Delete the temporary spec; `npm run check` exits 0 | 5.4, 5.5 |
| V8 warning fails | Temporary spec that triggers a warning-level rule (or run `eslint --max-warnings=0` on a file with an unused `eslint-disable` report) and confirm a non-zero exit | 1.4 |
| V9 config content | Read `eslint.config.mjs`: ignores, `projectService`, `tests/**/*.ts` scope for Playwright rules, `**/*.mjs` block, `no-empty-pattern` option, `prettier` last, a comment on every relaxed rule; read `.prettierrc`, `.editorconfig`, `.prettierignore` | 2.1 to 2.8, 3.1 to 3.3 |
| V10 scaffold unchanged | `npx playwright test --list --pass-with-no-tests` exits 0; `git status` shows no client, fixture, Page Object, setup spec or committed spec | 7.4, 7.5 |

## Risks

| Risk | Handling |
| --- | --- |
| TypeScript 6.0 rejects an option in `tsconfig.json` | V1 and V3 catch it; adjust the option and update `tech.md` |
| `projectService` cannot find a file outside `include` | Decision 4 |
| Newer `eslint-plugin-playwright` renames the `flat/recommended` config | V9; use the name the installed version exports and update `tech.md` |
| `strictTypeChecked` reports findings in `env.ts` or `playwright.config.ts` | Decision 3: fix the code, do not disable globally |
| The development machine runs Node 22, not 26 | Tools used here support Node 22; record the Node and npm versions in the TK_34_Document (as in TK-33) |
