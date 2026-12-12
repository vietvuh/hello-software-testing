# TK-36 Functional tests for the health check

| Field | Value |
| --- | --- |
| Issue | [#59](https://github.com/vietvuh/hello-software-testing/issues/59) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-08, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-35, TK-5 |
| Estimate | S |

## Description

Complete the health suite. TK-35 already automates `TC-HEALTH-04`; this task adds the other two
cases to the same spec, looping over the data rows of each case.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case). Spec file:
`playwright/tests/api/public/health.spec.ts`.

Test cases:

- [TC-HEALTH-05](../../../test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md)
- [TC-HEALTH-06](../../../test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: Every health case is automated
  Given TK-35 is done
  When I run "npx playwright test --list --project=api-public -g TC-HEALTH"
  Then TC-HEALTH-04, 05 and 06 are listed
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
