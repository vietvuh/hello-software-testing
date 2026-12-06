# TK-20 frontend-pr workflow (checks on pull requests)

| Field | Value |
| --- | --- |
| Issue | [#41](https://github.com/vietvuh/hello-software-testing/issues/41) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-04, REQ-DEL-08 |
| Depends on | TK-13, TK-14 |
| Estimate | M |

## Description

`.github/workflows/frontend-pr.yml`, on `pull_request` to `main`:

- Always runs (a skipped required check would block unrelated PRs). A change-detection job
  (e.g. `dorny/paths-filter`) decides whether `frontend/**` changed; a final job named
  `frontend-pr` reports the result and passes when the frontend is unchanged.
- When changed (`working-directory: frontend`): checkout → `pnpm/action-setup` →
  `actions/setup-node` with `node-version-file: frontend/.nvmrc` and pnpm cache →
  `pnpm install --frozen-lockfile` → `format:check` → `lint --max-warnings=0` →
  `typecheck` → `test:ci` → `build` → upload coverage. Optional: `docker build` without
  push, `pnpm audit --prod`.
- Concurrency: cancel in-progress runs for the same PR. `permissions: contents: read`.
  Pinned action versions.

## Acceptance criteria

```gherkin
Scenario: Frontend change with passing checks
  Given a PR to main changes frontend/
  Then format, lint, typecheck, tests with coverage and build run
  And the "frontend-pr" check passes

Scenario Outline: Failing step fails the check
  Given a PR to main changes frontend/ and <breaks>
  Then the "frontend-pr" check fails

  Examples:
    | breaks                        |
    | a file is not Prettier-formatted |
    | ESLint reports a warning      |
    | a type error is introduced    |
    | a unit test fails             |
    | coverage drops below threshold|
    | the build fails               |

Scenario: Change outside frontend
  Given a PR to main changes only backend/ or docs/
  Then the "frontend-pr" check passes without running the frontend steps
```
