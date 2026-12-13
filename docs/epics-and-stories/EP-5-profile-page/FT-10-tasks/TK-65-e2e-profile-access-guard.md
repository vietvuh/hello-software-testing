# TK-65 E2E tests: profile access guard

| Field | Value |
| --- | --- |
| Issue | [#98](https://github.com/vietvuh/hello-software-testing/issues/98) |
| Feature | [FT-10](../FT-10-profile-access-guard.md) |
| Status | Done |
| Requirements | REQ-APP-22, REQ-TST-04, REQ-TST-07 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-63, TK-64; for the secured cases also TK-27, TK-28 |
| Estimate | M |

## Description

Automate the FT-10 cases with Playwright. Test automation task: work only in `playwright/`
(plus the `docs/` updates below). Spec:
[.kiro/specs/tk-65-e2e-profile-access-guard](../../../../.kiro/specs/tk-65-e2e-profile-access-guard/requirements.md).

- A `ProfilePage` page object, reusing the existing stubs and `logIn` flow.
- Public cases in `tests/e2e/public/profile-guard.spec.ts`, secured cases in
  `tests/e2e/secured/profile-guard.spec.ts` with trace, video and screenshot off.
- Update the `/#/profile` row of TC-SHELL-01 (case and test): a visitor now sees `Login`.

Test cases ([test design](../../../test/FT-10/test-design.md)):

- [TC-GUARD-01](../../../test/FT-10/test-cases/TC-GUARD-01-TK-64-visitor-redirected.md) A visitor is redirected from Profile to Login
- [TC-GUARD-02](../../../test/FT-10/test-cases/TC-GUARD-02-TK-64-back-after-redirect.md) Back after the redirect does not loop to Login
- [TC-GUARD-03](../../../test/FT-10/test-cases/TC-GUARD-03-TK-64-signed-in-stays.md) A signed-in user opens Profile directly
- [TC-GUARD-04](../../../test/FT-10/test-cases/TC-GUARD-04-TK-64-loading-state.md) Loading is shown while the session is checked
- [TC-GUARD-05](../../../test/FT-10/test-cases/TC-GUARD-05-TK-64-session-ended.md) An ended Auth0 session leads to Login
- [TC-GUARD-06](../../../test/FT-10/test-cases/TC-GUARD-06-TK-64-blocked-cookie-restored.md) A blocked cookie still restores Profile
- [TC-GUARD-07](../../../test/FT-10/test-cases/TC-GUARD-07-TK-64-other-silent-errors.md) Other silent errors lead to Login
- [TC-GUARD-08](../../../test/FT-10/test-cases/TC-GUARD-08-TK-64-return-after-login.md) Login after the redirect returns to Profile
- [TC-GUARD-09](../../../test/FT-10/test-cases/TC-GUARD-09-TK-64-return-after-retry.md) A cancelled login, then a retry, still returns to Profile
- [TC-GUARD-10](../../../test/FT-10/test-cases/TC-GUARD-10-TK-64-login-from-landing.md) Login from the landing page, then open Profile
- [TC-GUARD-11](../../../test/FT-10/test-cases/TC-GUARD-11-TK-64-real-redirect-and-return.md) A visitor opens Profile, logs in and lands on it
- [TC-GUARD-12](../../../test/FT-10/test-cases/TC-GUARD-12-TK-64-real-login-from-landing.md) Log in from the landing page and reload Profile
- [TC-GUARD-13](../../../test/FT-10/test-cases/TC-GUARD-13-TK-64-real-after-logout.md) After logout Profile is not reachable

## Acceptance criteria

```gherkin
Scenario: Public cases pass without credentials
  Given only the frontend is running and no AUTH0_* variable is set
  When I run "npm run test:e2e:public"
  Then a test titled with each of TC-GUARD-01 to 10 and tagged @e2e passes
  And the earlier public E2E tests still pass

Scenario: Secured cases pass on the real tenant
  Then TC-GUARD-11 to 13 pass

Scenario: A missing guard is caught
  Given the app renders the Profile page for a visitor
  Then TC-GUARD-01 and TC-GUARD-11 fail
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
