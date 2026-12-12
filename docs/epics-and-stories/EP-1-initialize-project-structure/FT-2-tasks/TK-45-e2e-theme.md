# TK-45 E2E tests: light and dark theme

| Field | Value |
| --- | --- |
| Issue | [#71](https://github.com/vietvuh/hello-software-testing/issues/71) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-NFR-04, REQ-TST-04 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-41, TK-16 |
| Estimate | S |

## Description

Automate the cases below in `playwright/tests/e2e/public/theme.spec.ts`. Blocked cases are not automated: leave their mapping rows `Blocked`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

Test cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-THEME-01](../../../test/FT-2/test-cases/TC-THEME-01-TK-16-follows-system-preference.md)
- [TC-THEME-02](../../../test/FT-2/test-cases/TC-THEME-02-TK-16-toggle-switches-scheme.md) (Blocked)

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
