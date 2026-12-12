# TK-35 Fixtures, health client and first API test

| Field | Value |
| --- | --- |
| Issue | [#58](https://github.com/vietvuh/hello-software-testing/issues/58) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | Done |
| Requirements | REQ-TST-03, REQ-TST-08 |
| Depends on | TK-33, TK-5 |
| Estimate | S |

## Description

Prove the layout end to end with one designed test case:

- `src/fixtures/api.fixture.ts` with `publicApi`, and `src/api/clients/health.client.ts`.
- `tests/api/public/health.spec.ts` automating
  [TC-HEALTH-04](../../../test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md).
- Set its row in
  [functional mapping](../../../../playwright/test-cases/functional/README.md) to
  `Automated`, and fill the case file's `Automated test` field.

## Acceptance criteria

```gherkin
Scenario: Health test passes
  Given the backend is running
  When I run "npm run test:api:public"
  Then "TC-HEALTH-04 health check returns 200 UP @api" passes

Scenario: Backend not running
  Given the backend is stopped
  When I run "npm run test:api:public"
  Then the test fails with a connection error

Scenario: No credentials needed
  Given no .env file
  Then the test still runs without a login
```

## Verification

Environment: Node v22.19.0, npm 10.9.3, Playwright 1.66.0. Commands run in `playwright/`.

| Scenario | Command | Observed result | Node / npm |
| --- | --- | --- | --- |
| Health test passes | `npm run test:api:public` | 1 passed (1.2s). `-g TC-HEALTH-04` selects exactly 1 test. `--list` shows only the `[api-public]` project. | v22.19.0 / 10.9.3 |
| Backend not running | `npm run test:api:public` with the backend stopped | Exit code 1. Error `ECONNREFUSED ::1:8000` and `127.0.0.1:8000`. The call log shows `GET http://localhost:8000/backend/v0/health`. With `API_BASE_URL=http://localhost:9999` the log names `http://localhost:9999/backend/v0/health`. | v22.19.0 / 10.9.3 |
| No credentials needed | `npm run test:api:public` with no `.env` and no `AUTH0_*` variables set | Passed. No `setup` test ran and no browser was launched. | v22.19.0 / 10.9.3 |

Additional checks:

- Failing-expectation check: status changed to 201, then an extra body field added. Both runs failed. The test was restored and passed again.
- `npm run check` and the type check passed.

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
