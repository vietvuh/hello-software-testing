# TK-40 Functional test for several allowed origins

| Field | Value |
| --- | --- |
| Issue | [#63](https://github.com/vietvuh/hello-software-testing/issues/63) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-24, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-39 |
| Estimate | M |

## Description

`TC-CORS-05` needs a backend started with two origins, so it cannot run against the default
one. Proposed: Playwright `webServer` starts a second backend on another port with
`CORS_ALLOWED_ORIGINS="http://a.test, http://b.test"` for this test only. That needs Go where
the tests run; if that is not wanted, mark the case `Manual` and say why in the mapping. Record
the choice in `playwright/design/`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case). Spec file:
`playwright/tests/api/public/cors-origins.spec.ts`.

Test cases:

- [TC-CORS-05](../../../test/FT-1/test-cases/TC-CORS-05-TK-31-several-origins.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: The other tests are not affected
  Given only the default backend can be started
  When I run "npm run test:api:public"
  Then the other public tests still run and pass
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
