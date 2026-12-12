# TK-34 Lint, formatting and type check

| Field | Value |
| --- | --- |
| Issue | [#57](https://github.com/vietvuh/hello-software-testing/issues/57) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | Done |
| Requirements | REQ-TST-09 |
| Depends on | TK-33 |
| Estimate | S |

## Description

Add ESLint 9 (flat config, `typescript-eslint` type-aware, `eslint-plugin-playwright`),
Prettier, `.editorconfig` and `npm run check`, as written in
[tech.md](../../../../playwright/design/tech.md#lint).

## Acceptance criteria

```gherkin
Scenario: Clean project passes
  When I run "npm run check"
  Then it succeeds with no warnings

Scenario Outline: Problem is caught
  Given a spec file with <problem>
  When I run "npm run check"
  Then it fails

  Examples:
    | problem                       |
    | a missing await on an expect  |
    | a type error                  |
    | unformatted code              |
```

## TypeScript decision

`typescript-eslint` 8.75.0 declares the peer range `typescript >=4.8.4 <6.1.0`, which
excludes TypeScript 7.0.2. `npm install` with TypeScript 7.0.2 failed with `ERESOLVE`
unless `--force` was used. `typescript` is therefore pinned to `~6.0.3` and 6.0.3 is
installed. `tsconfig.json` is unchanged. Lift the pin when `typescript-eslint` supports
TypeScript 7.

## Versions

| Tool | Version |
| --- | --- |
| Node | v22.19.0 (`engines` wants `>=26`, so npm prints an `EBADENGINE` warning) |
| npm | 10.9.3 |
| eslint | 9.39.5 |
| @eslint/js | 9.39.5 |
| typescript-eslint | 8.75.0 |
| eslint-plugin-playwright | 2.12.2 |
| eslint-config-prettier | 10.2.0 |
| prettier | 3.10.2 |
| typescript | 6.0.3 |
| @playwright/test | 1.66.0 |

## Verification

| Scenario | Result |
| --- | --- |
| Clean project | `npm run check` exits 0. `npm ci` is clean, `package-lock.json` is unchanged, `npx playwright test --list` exits 0. |
| Missing await | Fails at `lint`, exit 1. Rules: `@typescript-eslint/require-await`, `@typescript-eslint/no-floating-promises`, `playwright/missing-playwright-await`. |
| Type error | Fails at `typecheck`, exit 2, `TS2322`. `lint` did not fire first. |
| Unformatted code | Fails at `format:check`, exit 1. `npm run format` repairs it. A warning-only lint finding also fails with exit 1 because of `--max-warnings=0`. |

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
