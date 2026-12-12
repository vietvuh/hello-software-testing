# TK-57 Playwright end-to-end tests for backend JWT verification

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-9](../FT-9-backend-jwt-verification.md) |
| Status | In progress: all cases automated, not merged |
| Requirements | REQ-APP-02, 04, 05, 21; REQ-TST-03, 07 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-56; for the secured cases also TK-25 to TK-28 (FT-8 is not needed, DEC-30) |
| Estimate | M |

## Description

Automate the FT-9 cases with Playwright. They run end to end over HTTP against the running
backend, and the secured ones use real Auth0 tokens from a browser login (DEC-30). They are
tagged `@api`, because backend behaviour is tested at the API
([testing.md](../../../../.kiro/steering/testing.md)). There is no screen to test in this
feature: browser `@e2e` tests of login belong to FT-8, and of the greeting to FT-12.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case).

Two parts; only the second needs credentials:

1. **Public cases**: TC-GREET-02 to 08 and 11 to 13 in `playwright/tests/api/public/greeting-auth.spec.ts`.
   - First, and before TK-56 is merged: `src/fixtures/second-backend.fixture.ts` gives the
     second backend placeholder `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` values.
2. **Secured cases**: TC-GREET-01, 09 and 10 in `playwright/tests/api/secured/greeting.spec.ts`.
   - `tests/setup/auth.setup.ts` logs in with the code flow and PKCE and keeps the access and
     ID tokens in the git-ignored `.auth/`
     ([design.md](../../../../playwright/design/design.md#authentication)).
   - Credentials come from `playwright/.env` or CI secrets, never from the repo.

Test cases ([test design](../../../test/FT-9/test-design.md)):

- [TC-GREET-01](../../../test/FT-9/test-cases/TC-GREET-01-TK-56-valid-token.md) A valid Auth0 access token is accepted
- [TC-GREET-02](../../../test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md) A request without a token is rejected
- [TC-GREET-03](../../../test/FT-9/test-cases/TC-GREET-03-TK-56-empty-bearer.md) An empty bearer counts as a missing token
- [TC-GREET-04](../../../test/FT-9/test-cases/TC-GREET-04-TK-56-token-outside-header.md) A token outside the Authorization header is ignored
- [TC-GREET-05](../../../test/FT-9/test-cases/TC-GREET-05-TK-56-wrong-scheme.md) A scheme other than Bearer is rejected
- [TC-GREET-06](../../../test/FT-9/test-cases/TC-GREET-06-TK-56-malformed-token.md) A malformed token is rejected
- [TC-GREET-07](../../../test/FT-9/test-cases/TC-GREET-07-TK-56-foreign-key.md) A JWT signed by another key is rejected
- [TC-GREET-08](../../../test/FT-9/test-cases/TC-GREET-08-TK-56-algorithm-attacks.md) Unsigned and HMAC tokens are rejected
- [TC-GREET-09](../../../test/FT-9/test-cases/TC-GREET-09-TK-56-tampered-token.md) A changed real token is rejected
- [TC-GREET-10](../../../test/FT-9/test-cases/TC-GREET-10-TK-56-id-token-audience.md) An ID token is not accepted as an access token
- [TC-GREET-11](../../../test/FT-9/test-cases/TC-GREET-11-TK-56-cors.md) The frontend origin can call the private endpoint and read a 401
- [TC-GREET-12](../../../test/FT-9/test-cases/TC-GREET-12-TK-56-methods.md) Other methods on /greeting are not found, with or without a token
- [TC-GREET-13](../../../test/FT-9/test-cases/TC-GREET-13-TK-56-near-miss-path.md) Near misses of /greeting are not found

## Acceptance criteria

```gherkin
Scenario: Public cases pass without credentials
  Given the backend is running and no AUTH0_TEST_* variable is set
  When I run "npm run test:api:public"
  Then a test titled with each public case ID and tagged @api passes, without a login

Scenario: Secured cases pass with a real login
  Given the backend is running for the test tenant and the test user's credentials are set
  When I run "npm run test:api"
  Then the setup project logs in once
  And TC-GREET-01, 09 and 10 pass

Scenario: A missing check is caught
  Given the greeting route has no JWT middleware
  When I run the public greeting tests
  Then TC-GREET-02 fails

Scenario: No token in the repository or the output
  When the tests have run
  Then tokens are only in the git-ignored .auth/ folder and local reports
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked, and `npm run check` passes
- [ ] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
