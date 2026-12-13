# TK-67 E2E tests: profile user information

| Field | Value |
| --- | --- |
| Issue | [#100](https://github.com/vietvuh/hello-software-testing/issues/100) |
| Feature | [FT-11](../FT-11-profile-user-information.md) |
| Status | Done |
| Requirements | REQ-APP-18, REQ-TST-04, REQ-TST-07 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-65, TK-66; for the secured cases also TK-28 |
| Estimate | M |

## Description

Automate the FT-11 cases with Playwright. Test automation task: work only in `playwright/`
(plus the `docs/` updates below). Spec:
[.kiro/specs/tk-67-e2e-profile-user-information](../../../../.kiro/specs/tk-67-e2e-profile-user-information/requirements.md).

- The Auth0 stub takes the claims of the ID token from the test.
- Extend the `ProfilePage` page object of TK-65.
- Public cases in `tests/e2e/public/profile.spec.ts`, secured cases in
  `tests/e2e/secured/profile.spec.ts` with trace, video and screenshot off.

Test cases ([test design](../../../test/FT-11/test-design.md)):

- [TC-PROF-01](../../../test/FT-11/test-cases/TC-PROF-01-TK-66-claims-shown.md) The profile shows the claims of the ID token
- [TC-PROF-02](../../../test/FT-11/test-cases/TC-PROF-02-TK-66-initials-without-picture.md) Initials are shown without a picture
- [TC-PROF-03](../../../test/FT-11/test-cases/TC-PROF-03-TK-66-picture-shown.md) The picture of the token is shown
- [TC-PROF-04](../../../test/FT-11/test-cases/TC-PROF-04-TK-66-broken-picture.md) A picture that does not load is replaced by initials
- [TC-PROF-05](../../../test/FT-11/test-cases/TC-PROF-05-TK-66-missing-claims.md) Missing claims are shown as Not provided
- [TC-PROF-06](../../../test/FT-11/test-cases/TC-PROF-06-TK-66-email-verification.md) The email badge follows email_verified
- [TC-PROF-07](../../../test/FT-11/test-cases/TC-PROF-07-TK-66-unusual-values.md) Long and non-ASCII values stay readable
- [TC-PROF-08](../../../test/FT-11/test-cases/TC-PROF-08-TK-66-markup-as-text.md) Markup in a claim is shown as text
- [TC-PROF-09](../../../test/FT-11/test-cases/TC-PROF-09-TK-66-tokens-not-shown.md) No raw token is on the page
- [TC-PROF-10](../../../test/FT-11/test-cases/TC-PROF-10-TK-66-no-backend-call.md) The profile page calls no API
- [TC-PROF-11](../../../test/FT-11/test-cases/TC-PROF-11-TK-66-after-reload.md) The information is shown again after a reload
- [TC-PROF-12](../../../test/FT-11/test-cases/TC-PROF-12-TK-66-real-login-from-landing.md) Log in from the landing page and see my information
- [TC-PROF-13](../../../test/FT-11/test-cases/TC-PROF-13-TK-66-real-tokens-not-shown.md) No real token is shown or stored
- [TC-PROF-14](../../../test/FT-11/test-cases/TC-PROF-14-TK-66-real-after-logout.md) After logout the information is gone

## Acceptance criteria

```gherkin
Scenario: Public cases pass without credentials
  Given only the frontend is running and no AUTH0_* variable is set
  When I run "npm run test:e2e:public"
  Then a test titled with each of TC-PROF-01 to 11 and tagged @e2e passes
  And the earlier public E2E tests still pass

Scenario: Secured cases pass on the real tenant
  Then TC-PROF-12 to 14 pass

Scenario: A leaked token is caught
  Given the app renders the access token on the profile page
  Then TC-PROF-09 and TC-PROF-13 fail

Scenario: No personal data or secret in the code or the report
  Then expected values of the test user come from the token and are never printed
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
