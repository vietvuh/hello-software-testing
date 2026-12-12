# TK-38 Functional tests for unsupported methods and OPTIONS

| Field | Value |
| --- | --- |
| Issue | [#61](https://github.com/vietvuh/hello-software-testing/issues/61) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-09, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-37 |
| Estimate | S |

## Description

Automate the cases about which **method** is allowed. Use `request.fetch` with `method` for
`PROPFIND` and `OPTIONS`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case). Spec file:
`playwright/tests/api/public/not-found.spec.ts`.

Test cases:

- [TC-ERR-19](../../../test/FT-1/test-cases/TC-ERR-19-TK-4-unsupported-method.md)
- [TC-ERR-20](../../../test/FT-1/test-cases/TC-ERR-20-TK-4-head-method.md)
- [TC-ERR-21](../../../test/FT-1/test-cases/TC-ERR-21-TK-4-unsupported-method-unknown-path.md)
- [TC-ERR-24](../../../test/FT-1/test-cases/TC-ERR-24-TK-4-options-known-path.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: HEAD is checked without a body
  When TC-ERR-20 runs
  Then it asserts status 404, the content type and an empty body
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
