# FT-7 Run tests locally against the Compose stack

| Field | Value |
| --- | --- |
| Issue | [#15](https://github.com/vietvuh/hello-software-testing/issues/15) |
| Epic | EP-3 |
| Status | Draft |
| Requirements | REQ-DEL-10; REQ-TST-06 ([docs/requirements](../../requirements/README.md)) |
| Area | platform, test |

## Description

A developer or student can run the Playwright suites (functional API and E2E) and the k6
performance tests on their machine against the local Compose stack, with one command each.

## Scope

1. Test configuration points at the local stack by default: frontend base URL
   `http://localhost:5173`, backend base URL `http://localhost:8000`, overridable by
   environment variables.
2. Playwright: one command for `@api` tests and one for `@e2e` tests, either from the host
   (`npx playwright test`) or in a container (official Playwright image) through a Compose
   `test` profile.
3. k6: one command to run a script against the local backend, either with a local `k6`
   binary or the `grafana/k6` image through the Compose `test` profile.
4. Auth0 test-user credentials for signed-in tests come from the untracked `.env`.
5. Reports kept locally (Playwright HTML report and traces, k6 summary).
6. `test/README.md` (k6) and [playwright/README.md](../../../playwright/README.md) explain how
   to run each suite locally.

Out of scope: writing the test cases themselves (Playwright and k6 features), running the
suites in CI, non-local targets.

## Feature acceptance criteria

```gherkin
Scenario: Run API tests locally
  Given the Compose stack is running
  When I run the documented Playwright API command
  Then the @api tests run against http://localhost:8000 and a report is produced

Scenario: Run E2E tests locally
  Given the Compose stack is running
  When I run the documented Playwright E2E command
  Then the @e2e tests run against http://localhost:5173 and a report with traces is produced

Scenario: Run k6 locally
  Given the Compose stack is running
  When I run the documented k6 command
  Then k6 runs against the local backend and prints its summary with threshold results

Scenario: Stack not running
  Given the Compose stack is not running
  When I run any test command
  Then it fails fast with a message that the app is not reachable
```

## Candidate stories

- Shared test configuration (base URLs, env vars).
- Playwright local run commands (host and container).
- k6 local run command (host and container).
- `test/README.md`.

## Test focus

- Commands work on Windows, macOS and Linux (container option avoids local installs).
- Base URL overrides work (equivalence: default, overridden, unreachable).

## Dependencies

- FT-6 (local stack). FT-14 sets up the Playwright project; the test suites come from the
  Playwright and k6 features (not yet defined: REQ-TST-03 to 05).

## Open questions

- Preferred way to run: from the host (needs Node and k6 installed) or containers via a
  Compose `test` profile (needs only Docker)? Plan supports both, container as default.
