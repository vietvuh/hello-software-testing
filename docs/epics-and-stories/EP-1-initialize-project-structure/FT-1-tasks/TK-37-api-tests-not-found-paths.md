# TK-37 Functional tests for not-found paths

| Field | Value |
| --- | --- |
| Issue | [#60](https://github.com/vietvuh/hello-software-testing/issues/60) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-09, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-35, TK-4 |
| Estimate | M |

## Description

Automate the cases about which **path** is found. Add one shared assertion for the not-found
response (status, content type, exact body) in `src/`, so no spec repeats it. TK-38 uses it too.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case). Spec file:
`playwright/tests/api/public/not-found.spec.ts`.

Test cases:

- [TC-ERR-16](../../../test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md)
- [TC-ERR-17](../../../test/FT-1/test-cases/TC-ERR-17-TK-4-unknown-api-version.md)
- [TC-ERR-18](../../../test/FT-1/test-cases/TC-ERR-18-TK-4-near-miss-path.md)
- [TC-ERR-22](../../../test/FT-1/test-cases/TC-ERR-22-TK-4-outside-backend.md)
- [TC-ERR-23](../../../test/FT-1/test-cases/TC-ERR-23-TK-4-token-on-unknown-path.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: The not-found response is asserted in one place
  When I search playwright/ for "ERR_NOT_FOUND"
  Then the expected body is defined once
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
