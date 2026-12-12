# TK-39 Functional tests for CORS

| Field | Value |
| --- | --- |
| Issue | [#62](https://github.com/vietvuh/hello-software-testing/issues/62) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-24, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-35, TK-31 |
| Estimate | M |

## Description

Automate the CORS cases that run against the default configuration
(`CORS_ALLOWED_ORIGINS=http://localhost:5173`). API requests may set the `Origin` header, so no
browser is needed. Assert both the headers that must be present and those that must be absent.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case). Spec file:
`playwright/tests/api/public/cors.spec.ts`.

Test cases:

- [TC-CORS-01](../../../test/FT-1/test-cases/TC-CORS-01-TK-31-preflight-allowed-origin.md)
- [TC-CORS-02](../../../test/FT-1/test-cases/TC-CORS-02-TK-31-preflight-other-origin.md)
- [TC-CORS-03](../../../test/FT-1/test-cases/TC-CORS-03-TK-31-allowed-origin-on-responses.md)
- [TC-CORS-04](../../../test/FT-1/test-cases/TC-CORS-04-TK-31-other-origin-on-responses.md)
- [TC-CORS-06](../../../test/FT-1/test-cases/TC-CORS-06-TK-31-near-miss-origin.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: A wrong origin setting is visible
  Given the backend runs with CORS_ALLOWED_ORIGINS=http://other.test
  When I run the CORS tests
  Then TC-CORS-01 and TC-CORS-03 fail
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
