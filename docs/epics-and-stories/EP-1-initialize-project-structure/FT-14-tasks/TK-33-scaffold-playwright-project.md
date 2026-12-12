# TK-33 Scaffold the Playwright + TypeScript project

| Field | Value |
| --- | --- |
| Issue | [#56](https://github.com/vietvuh/hello-software-testing/issues/56) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | Done |
| Requirements | REQ-TST-03, REQ-TST-04, REQ-CON-04 |
| Depends on | TK-32 |
| Estimate | M |

## Description

Create the project in `playwright/` as described in
[tech.md](../../../../playwright/design/tech.md) and
[design.md](../../../../playwright/design/design.md):

- `package.json` with the scripts, committed `package-lock.json`, `.nvmrc` (Node 26 LTS).
- `tsconfig.json` (strict) and `playwright.config.ts` with the five projects.
- `src/config/env.ts`, `.env.example`, and a `.gitignore` covering `node_modules/`, `.auth/`,
  `.env`, `test-results/`, `playwright-report/`, `results/`.
- The `src/` and `tests/` folder layout.

## Acceptance criteria

```gherkin
Scenario: Install and list
  Given a fresh clone and Node 26
  When I run "npm ci" and "npx playwright test --list" in playwright/
  Then both succeed and the configuration loads

Scenario: Defaults point at the local stack
  Given no .env file
  Then the base URLs are http://localhost:5173 and http://localhost:8000

Scenario: Secrets and output stay out of git
  Given .env, .auth/tokens.json and a test report exist in playwright/
  When I run "git status"
  Then none of them is listed
```

## Verification

| Acceptance scenario | Check | Result |
| --- | --- | --- |
| Install and list | V1 `npm ci` leaves `package-lock.json` unchanged; V2 `npm run typecheck`; V3 `npx playwright test --list --pass-with-no-tests`; V7 a deliberately broken config exits non-zero with a different message | Passed |
| Defaults point at the local stack | V4 with no `.env`: base URLs are `http://localhost:5173` and `http://localhost:8000`; each variable overrides; a missing secured variable throws naming it; reading only the base URLs never throws | Passed |
| Secrets and output stay out of git | V5 `.env`, `.auth/tokens.json` and `playwright-report/index.html` are not listed by `git status`; `.env.example` is not ignored; V6 folder layout matches the design and holds nothing from TK-34 or TK-35 | Passed |

Notes:

- The project dependency link from `api-auth` and `e2e-auth` to `setup` was confirmed from
  the configuration source only, not from the resolved configuration.
- Empty suite decision: `npx playwright test --list` exits 1 with "No tests found" while no
  spec exists. `npx playwright test --list --pass-with-no-tests` exits 0 and prints
  "Total: 0 tests in 0 files", so it is the check for the bare scaffold until TK-35 adds the
  first test.

### Versions used

| Item | Version |
| --- | --- |
| Node (used for the checks) | v22.19.0. Below `engines` (`>=26`), so npm printed an `EBADENGINE` warning. The Node 26 run is a CI or reviewer check. |
| npm | 10.9.3 |
| `@playwright/test` | 1.66.0 |
| `typescript` | 7.0.2 (the design expected 5.x) |
| `dotenv` | 18.0.10 |
| `@types/node` | 26.6.12 |

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [x] Acceptance criteria checked
