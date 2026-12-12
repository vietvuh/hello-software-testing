# TK-43 E2E tests: missing or invalid config.json

| Field | Value |
| --- | --- |
| Issue | [#69](https://github.com/vietvuh/hello-software-testing/issues/69) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-12, REQ-TST-04 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-41, TK-15 |
| Estimate | S |

## Description

Automate the cases below in `playwright/tests/e2e/public/config-errors.spec.ts`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

Test cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-CONFIG-05](../../../test/FT-2/test-cases/TC-CONFIG-05-TK-15-config-cannot-be-loaded.md)
- [TC-CONFIG-06](../../../test/FT-2/test-cases/TC-CONFIG-06-TK-15-config-not-json.md)
- [TC-CONFIG-07](../../../test/FT-2/test-cases/TC-CONFIG-07-TK-15-config-invalid-fields.md)
- [TC-CONFIG-08](../../../test/FT-2/test-cases/TC-CONFIG-08-TK-15-error-screen-on-deep-link.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the frontend
  Given the frontend is running
  When I run the e2e-public project
  Then a test titled with each case ID above that is not Blocked, tagged @e2e, passes
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each automated case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
