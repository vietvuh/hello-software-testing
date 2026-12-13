# TK-55 E2E tests: landing page

| Field | Value |
| --- | --- |
| Issue | [#85](https://github.com/vietvuh/hello-software-testing/issues/85) |
| Feature | [FT-4](../FT-4-landing-page-top-bar-and-welcome.md) |
| Status | Done |
| Requirements | REQ-APP-13, REQ-APP-14, REQ-TST-04 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-41, TK-54 |
| Estimate | M |

## Description

Automate the cases below in `playwright/tests/e2e/public/landing.spec.ts`.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

- Add a `helloStub` fixture next to `configStub` (status, body, hold and release, abort,
  recorded requests), sending the CORS header, and a `LandingPage` Page Object.
- Automate [TC-CONFIG-10](../../../test/FT-2/test-cases/TC-CONFIG-10-TK-15-new-backend-url-is-used.md),
  no longer blocked.
- Update the FT-2 specs, case files and test design as listed under
  [Effect on earlier cases](../../../test/FT-4/test-design.md#effect-on-earlier-cases).
- Update `playwright/design/` and `playwright/README.md`.

Test cases ([test design](../../../test/FT-4/test-design.md)):

- [TC-LAND-01](../../../test/FT-4/test-cases/TC-LAND-01-TK-54-visitor-sees-welcome.md)
- [TC-LAND-02](../../../test/FT-4/test-cases/TC-LAND-02-TK-54-loading-state.md)
- [TC-LAND-03](../../../test/FT-4/test-cases/TC-LAND-03-TK-54-backend-error.md)
- [TC-LAND-04](../../../test/FT-4/test-cases/TC-LAND-04-TK-54-unusable-response.md)
- [TC-LAND-05](../../../test/FT-4/test-cases/TC-LAND-05-TK-54-reload-recovers.md)
- [TC-LAND-06](../../../test/FT-4/test-cases/TC-LAND-06-TK-54-calls-configured-backend.md)
- [TC-LAND-07](../../../test/FT-4/test-cases/TC-LAND-07-TK-54-markup-shown-as-text.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the frontend
  Given only the frontend is running
  When I run the e2e-public project
  Then a test titled with each case ID above, and TC-CONFIG-10, tagged @e2e, passes
  And the FT-2 tests still pass

Scenario: A missing error state is caught
  Given the landing page shows nothing when the call fails
  When I run the landing tests
  Then TC-LAND-03 fails
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
