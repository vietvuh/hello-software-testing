# TK-42 E2E tests: loading config.json

| Field | Value |
| --- | --- |
| Issue | [#68](https://github.com/vietvuh/hello-software-testing/issues/68) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-12, REQ-NFR-02, REQ-TST-04 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-41, TK-15 |
| Estimate | M |

## Description

Automate the cases below in `playwright/tests/e2e/public/config.spec.ts`. Blocked cases are not automated: leave their mapping rows `Blocked`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

Test cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-CONFIG-01](../../../test/FT-2/test-cases/TC-CONFIG-01-TK-15-valid-config-at-start-up.md)
- [TC-CONFIG-02](../../../test/FT-2/test-cases/TC-CONFIG-02-TK-15-no-page-before-config.md)
- [TC-CONFIG-03](../../../test/FT-2/test-cases/TC-CONFIG-03-TK-15-config-read-again-on-reload.md)
- [TC-CONFIG-04](../../../test/FT-2/test-cases/TC-CONFIG-04-TK-15-served-default-config.md)
- [TC-CONFIG-09](../../../test/FT-2/test-cases/TC-CONFIG-09-TK-15-no-secrets-in-config.md)
- [TC-CONFIG-10](../../../test/FT-2/test-cases/TC-CONFIG-10-TK-15-new-backend-url-is-used.md) (Blocked)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the frontend
  Given the frontend is running
  When I run the e2e-public project
  Then a test titled with each case ID above that is not Blocked, tagged @e2e, passes

Scenario: Rendering too early is caught
  Given the app renders pages before config.json has arrived
  When I run the config tests
  Then TC-CONFIG-02 fails
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each automated case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
