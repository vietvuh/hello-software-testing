# TK-53 Functional tests for the Welcome API

| Field | Value |
| --- | --- |
| Issue | [#83](https://github.com/vietvuh/hello-software-testing/issues/83) |
| Feature | [FT-5](../FT-5-backend-welcome-api.md) |
| Status | Done |
| Requirements | REQ-APP-01, REQ-APP-09, REQ-APP-24, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-52, TK-40 |
| Estimate | M |

## Description

Automate the cases below in `playwright/tests/api/public/hello.spec.ts`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

- Add `src/api/clients/hello.client.ts` and its fixture.
- TC-HELLO-02 to 04 need a backend started with a chosen `APP_NAME`. Extend
  `src/fixtures/second-backend.fixture.ts` (TK-40) so a test can give the environment
  variables, including leaving one unset, and keep TC-CORS-05 passing. The second backend
  must not inherit `APP_NAME` from the shell that runs the tests.
- As for TC-CORS-05, those cases need Go: skipped without it locally, failed when `CI` is set.
- Update `playwright/design/` and `playwright/README.md`.

Test cases ([test design](../../../test/FT-5/test-design.md)):

- [TC-HELLO-01](../../../test/FT-5/test-cases/TC-HELLO-01-TK-52-returns-welcome.md)
- [TC-HELLO-02](../../../test/FT-5/test-cases/TC-HELLO-02-TK-52-configured-name.md)
- [TC-HELLO-03](../../../test/FT-5/test-cases/TC-HELLO-03-TK-52-default-name.md)
- [TC-HELLO-04](../../../test/FT-5/test-cases/TC-HELLO-04-TK-52-special-characters.md)
- [TC-HELLO-05](../../../test/FT-5/test-cases/TC-HELLO-05-TK-52-client-input.md)
- [TC-HELLO-06](../../../test/FT-5/test-cases/TC-HELLO-06-TK-52-unsupported-methods.md)
- [TC-HELLO-07](../../../test/FT-5/test-cases/TC-HELLO-07-TK-52-options.md)
- [TC-HELLO-08](../../../test/FT-5/test-cases/TC-HELLO-08-TK-52-cors.md)
- [TC-HELLO-09](../../../test/FT-5/test-cases/TC-HELLO-09-TK-52-near-miss-path.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: A wrong message is caught
  Given the backend returns a different welcome text
  When I run the hello tests
  Then TC-HELLO-01 or TC-HELLO-02 fails
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
