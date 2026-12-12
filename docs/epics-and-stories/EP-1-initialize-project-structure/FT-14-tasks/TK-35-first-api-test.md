# TK-35 Fixtures, health client and first API test

| Field | Value |
| --- | --- |
| Issue | [#58](https://github.com/vietvuh/hello-software-testing/issues/58) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | Draft |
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

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
