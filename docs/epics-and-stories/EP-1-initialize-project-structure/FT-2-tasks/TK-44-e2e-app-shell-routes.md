# TK-44 E2E tests: app shell and routes

| Field | Value |
| --- | --- |
| Issue | [#70](https://github.com/vietvuh/hello-software-testing/issues/70) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-11, REQ-TST-04 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-41, TK-17 |
| Estimate | S |

## Description

Automate the cases below in `playwright/tests/e2e/public/app-shell.spec.ts`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

Test cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-SHELL-01](../../../test/FT-2/test-cases/TC-SHELL-01-TK-17-known-routes.md)
- [TC-SHELL-02](../../../test/FT-2/test-cases/TC-SHELL-02-TK-17-unknown-route.md)
- [TC-SHELL-03](../../../test/FT-2/test-cases/TC-SHELL-03-TK-17-top-bar-on-every-page.md)
- [TC-SHELL-04](../../../test/FT-2/test-cases/TC-SHELL-04-TK-17-login-navigates.md)
- [TC-SHELL-05](../../../test/FT-2/test-cases/TC-SHELL-05-TK-17-back-forward-reload.md)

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
