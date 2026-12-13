# Design Document: TK-67 E2E tests for the profile page

Spec: [requirements.md](requirements.md). Work only in `playwright/` (plus `docs/`).

## Files

| File | Change |
| --- | --- |
| `src/fixtures/auth0.stub.ts` | `onTokenSuccess(claims?)`: the claims are merged into the ID token |
| `src/fixtures/ui.fixture.ts` | `signedIn(claims?)` passes them on |
| `src/ui/pages/profile.page.ts` | From TK-65; add `card`, `name`, `value(label)` (role `definition`), `picture`, `badge` |
| `tests/e2e/public/profile.spec.ts` (new) | TC-PROF-01 to 11 |
| `tests/e2e/secured/profile.spec.ts` (new) | TC-PROF-12 to 14 |

## Notes

- Claim rows use the `test.describe` pattern of TC-SHELL-01.
- TC-PROF-03 and 04: `page.route` on the image host, a small PNG in `test-data/`, and check
  `naturalWidth` for a loaded image.
- TC-PROF-07: `scrollWidth <= clientWidth` on the document element.
- TC-PROF-09: the stub does not expose the ID token today; read it from the answered
  `/oauth/token` response, and search `page.content()`.
- TC-PROF-10: record every request whose path starts with `/backend/`.
- Secured: decode the ID token of `logIn(page)`; compare in the test and assert on a boolean,
  as `signed-in-landing.spec.ts` does. TC-PROF-13 reuses `browserStorage`.

## Verification

Run both projects three times. Then run against a build that prints the access token on the
page: TC-PROF-09 and 13 must fail.
