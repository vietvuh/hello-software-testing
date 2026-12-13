# TK-63 E2E tests: signed-in landing page

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-12](../FT-12-signed-in-landing-page.md) |
| Status | In progress: all cases automated, not merged |
| Requirements | REQ-APP-03, 16, 17, REQ-TST-04, REQ-TST-07 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-61, TK-62; for the secured cases also TK-27, TK-28 |
| Estimate | M |

## Description

Automate the FT-12 cases with Playwright. Test automation task: work only in `playwright/`
(plus the `docs/` updates below). Spec:
[.kiro/specs/tk-63-e2e-signed-in-landing-page](../../../../.kiro/specs/tk-63-e2e-signed-in-landing-page/requirements.md).

- A `/greeting` stub fixture, and a fixture that opens the app signed in with stub tokens.
- Public cases in `tests/e2e/public/signed-in-landing.spec.ts`, secured cases in
  `tests/e2e/secured/signed-in-landing.spec.ts` with trace, video and screenshot off.
- Add the `/greeting` stub to the public silent-login tests that sign in.

Test cases ([test design](../../../test/FT-12/test-design.md)):

- [TC-LAND-08](../../../test/FT-12/test-cases/TC-LAND-08-TK-62-greeting-shown.md) A signed-in user sees the greeting instead of the welcome message
- [TC-LAND-09](../../../test/FT-12/test-cases/TC-LAND-09-TK-62-signed-in-top-bar.md) The signed-in top bar has Profile and Logout
- [TC-LAND-10](../../../test/FT-12/test-cases/TC-LAND-10-TK-62-profile-button.md) Profile leads to the profile page
- [TC-LAND-11](../../../test/FT-12/test-cases/TC-LAND-11-TK-62-greeting-loading.md) A loading state is shown while the greeting is fetched
- [TC-LAND-12](../../../test/FT-12/test-cases/TC-LAND-12-TK-62-rejected-token.md) A rejected token signs the user out
- [TC-LAND-13](../../../test/FT-12/test-cases/TC-LAND-13-TK-62-greeting-unavailable.md) A failed greeting keeps the user signed in
- [TC-LAND-14](../../../test/FT-12/test-cases/TC-LAND-14-TK-62-greeting-markup.md) The greeting is shown as text
- [TC-LAND-15](../../../test/FT-12/test-cases/TC-LAND-15-TK-62-visitor-unchanged.md) A visitor gets no greeting and no private call
- [TC-LAND-16](../../../test/FT-12/test-cases/TC-LAND-16-TK-62-greeting-after-login.md) A test user logs in and is greeted by name
- [TC-LAND-17](../../../test/FT-12/test-cases/TC-LAND-17-TK-62-greeting-after-reload.md) The greeting comes back after a reload
- [TC-LAND-18](../../../test/FT-12/test-cases/TC-LAND-18-TK-62-greeting-profile-logout.md) Login, greeting, profile and logout in one flow

## Acceptance criteria

```gherkin
Scenario: Public cases pass without credentials
  Given only the frontend is running and no AUTH0_* variable is set
  When I run "npm run test:e2e:public"
  Then a test titled with each of TC-LAND-08 to 15 and tagged @e2e passes
  And the earlier public E2E tests still pass

Scenario: Secured cases pass on the real tenant
  Then TC-LAND-16 to 18 pass

Scenario: A missing token is caught
  Given the app calls /greeting without the Authorization header
  Then TC-LAND-08 and TC-LAND-16 fail

Scenario: No secret or name in the code
  Then the expected name is read from the token and written nowhere
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
