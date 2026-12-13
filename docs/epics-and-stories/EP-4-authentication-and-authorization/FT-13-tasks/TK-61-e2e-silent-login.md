# TK-61 E2E tests: silent login

| Field | Value |
| --- | --- |
| Issue | [#91](https://github.com/vietvuh/hello-software-testing/issues/91) |
| Feature | [FT-13](../FT-13-silent-login.md) |
| Status | In progress: all cases automated and merged; WebKit not run |
| Requirements | REQ-APP-23, REQ-NFR-01, REQ-TST-04, REQ-TST-07 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-59, TK-60; for the secured cases also TK-26, TK-28 |
| Estimate | M |

## Description

Automate the FT-13 cases with Playwright. Test automation task: work only in `playwright/`
(plus the `docs/` updates below). Spec:
[.kiro/specs/tk-61-e2e-silent-login](../../../../.kiro/specs/tk-61-e2e-silent-login/requirements.md).

- Extend the Auth0 stub (TK-59) to tell the hidden and the full-page `/authorize` requests
  apart, and add a way to set the hint cookie.
- Public cases in `tests/e2e/public/silent-login.spec.ts`, secured cases in
  `tests/e2e/secured/silent-login.spec.ts` with trace, video and screenshot off.
- Run the two silent-login files in Firefox and WebKit too (FT-13 test focus): cookie
  behaviour differs there.

Test cases ([test design](../../../test/FT-13/test-design.md)):

- [TC-SILENT-01](../../../test/FT-13/test-cases/TC-SILENT-01-TK-60-no-hint-no-request.md) Without the hint cookie Auth0 is not contacted
- [TC-SILENT-02](../../../test/FT-13/test-cases/TC-SILENT-02-TK-60-landing-restores.md) The landing page signs a returning user in
- [TC-SILENT-03](../../../test/FT-13/test-cases/TC-SILENT-03-TK-60-login-page-restores.md) The login page sends a returning user to the landing page
- [TC-SILENT-04](../../../test/FT-13/test-cases/TC-SILENT-04-TK-60-session-ended.md) An ended Auth0 session leaves a visitor, without an error
- [TC-SILENT-05](../../../test/FT-13/test-cases/TC-SILENT-05-TK-60-other-silent-errors.md) Consent or interaction needed leaves a visitor
- [TC-SILENT-06](../../../test/FT-13/test-cases/TC-SILENT-06-TK-60-loading-state.md) A loading state is shown while the attempt runs
- [TC-SILENT-07](../../../test/FT-13/test-cases/TC-SILENT-07-TK-60-no-answer.md) The attempt gives up after 10 seconds
- [TC-SILENT-08](../../../test/FT-13/test-cases/TC-SILENT-08-TK-60-blocked-cookie-fallback.md) A full-page check restores the session when the hidden one cannot
- [TC-SILENT-09](../../../test/FT-13/test-cases/TC-SILENT-09-TK-60-fallback-only-once.md) The check is not repeated after Auth0 said there is no session
- [TC-SILENT-10](../../../test/FT-13/test-cases/TC-SILENT-10-TK-60-reload-stays-signed-in.md) A reload keeps the user signed in
- [TC-SILENT-11](../../../test/FT-13/test-cases/TC-SILENT-11-TK-60-new-tab.md) A new tab is signed in
- [TC-SILENT-12](../../../test/FT-13/test-cases/TC-SILENT-12-TK-60-auth0-session-gone.md) When the Auth0 session is gone the user is a visitor
- [TC-SILENT-13](../../../test/FT-13/test-cases/TC-SILENT-13-TK-60-after-logout.md) After logout a new tab is not signed in
- [TC-SILENT-14](../../../test/FT-13/test-cases/TC-SILENT-14-TK-60-tokens-stay-in-memory.md) After a silent login no token is stored

## Acceptance criteria

```gherkin
Scenario: Public cases pass without credentials
  Given only the frontend is running and no AUTH0_* variable is set
  When I run "npm run test:e2e:public"
  Then a test titled with each of TC-SILENT-01 to 09 and tagged @e2e passes
  And the earlier public E2E tests still pass

Scenario: Secured cases pass on the real tenant
  Then TC-SILENT-10 to 14 pass in Chromium, Firefox and WebKit,
    or each failure in Firefox or WebKit is recorded against OQ-13

Scenario: A missing silent login is caught
  Given useRefreshTokensFallback is off
  Then TC-SILENT-10 fails

Scenario: No secret in the output
  Then no trace, video or screenshot of the secured cases exists
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/e2e/README.md) and its
      `Automated test` field names the spec file
