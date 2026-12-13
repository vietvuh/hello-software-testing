# Design Document: TK-65 E2E tests for the profile access guard

Spec: [requirements.md](requirements.md). Work only in `playwright/` (plus `docs/`).

## Files

| File | Change |
| --- | --- |
| `src/ui/pages/profile.page.ts` (new) | `goto()`, `heading` (role `heading`, name `Profile`, in `main`) |
| `src/fixtures/ui.fixture.ts` | `profilePage` fixture |
| `src/ui/flows/log-in.ts` | Split out the Universal Login part, so TC-GUARD-11 can start on `/#/login`; `logIn(page)` keeps its behaviour |
| `tests/e2e/public/profile-guard.spec.ts` (new) | TC-GUARD-01 to 10 |
| `tests/e2e/secured/profile-guard.spec.ts` (new) | TC-GUARD-11 to 13 |
| `tests/e2e/public/app-shell.spec.ts` | `/#/profile` row expects `Login` |

## Reused

- `signedIn`, `returningVisitor`, `auth0Stub`, `helloStub`, `greetingStub`, `loginPage`,
  `topBar` fixtures.
- `onSilentAuthorize`, `holdSilent`, `onAuthorize`, `onTokenSuccess` of the Auth0 stub; no stub
  change is expected. TC-GUARD-09 answers by call count inside `onAuthorize`.

## Notes

- Cases with rows (TC-GUARD-07) follow the `test.describe` pattern of TC-SHELL-01.
- TC-GUARD-05 and 08: assert on `auth0Stub.authorizeRequests` and `greetingStub.requestCount`
  after the final heading is visible, so the check cannot pass too early.
- TC-GUARD-01: assert the `Login` heading first, then that no `Profile` heading exists.
- The secured file sets an empty `storageState`, as `signed-in-landing.spec.ts` does.

## Verification

Run both projects three times. Then run against a build without the guard: TC-GUARD-01 and 11
must fail.
