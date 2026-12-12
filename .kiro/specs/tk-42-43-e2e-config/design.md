# Design Document

## Overview

Two spec files under `tests/e2e/public/` automate nine FT-2 cases (TC-CONFIG-01 to 09) on the
TK-41 fixtures. TC-CONFIG-10 stays `Blocked` until FT-4 calls the backend.

## Starting point

| Item | State |
| --- | --- |
| `ui.fixture.ts`: `configStub`, `topBar`, `appShellPage`, `configErrorPage` | Built (TK-41) |
| Frontend start-up (`bootstrap.tsx`) | Loads `/config.json`, then renders the app or `ConfigErrorScreen` (`main role="alert"`) |
| `_tk41-verify.spec.ts` | TK-41's temporary spec, committed although TK-41 task 6 says delete it |
| TK-41 tasks 5 to 11 (cleanup and docs) | Not ticked; TK-41 still `Draft` |

## Architecture

```text
tests/e2e/public/config.spec.ts          TC-CONFIG-01, 02, 03, 04, 09
tests/e2e/public/config-errors.spec.ts   TC-CONFIG-05, 06, 07, 08
        │
        ▼
src/fixtures/ui.fixture.ts     configStub, page objects, typed validConfig
src/ui/pages/*.page.ts         locators
src/ui/assertions/config-error.ts   expectConfigError(), shared by the four error cases
```

## Changes to shared code

| File | Change | Why |
| --- | --- | --- |
| `src/fixtures/ui.fixture.ts` | Export a `FrontendConfig` interface; type `validConfig` with it (today `unknown`) | TC-CONFIG-07 removes and changes keys. The type is declared here, not imported from `frontend/`, so tests stay black-box |
| `src/ui/pages/config-error.page.ts` | Add `appHeading(name)`: page-wide, exact-name heading locator | The error screen's `<main role="alert">` has no `main` role, so `appShellPage.heading()` would match nothing whatever was rendered, and an absence check would always pass |
| `src/ui/pages/app-shell.page.ts` | Add `waitForRender()`: resolves after two animation frames | Gives a too-early render the chance to appear before TC-CONFIG-02 checks for absence |
| `src/ui/assertions/config-error.ts` | New `expectConfigError(configErrorPage, topBar)` | One place for the expected result of TC-CONFIG-05 to 08 |
| `eslint.config.mjs` | Add `expectConfigError` to `assertFunctionNames` | Same pattern as `expectNotFound` |

```ts
export async function expectConfigError(errorPage: ConfigErrorPage, topBar: TopBar) {
  // Positive first: the absence checks below mean something only once the screen is up.
  await expect(errorPage.heading).toBeVisible();
  await expect(topBar.login()).toHaveCount(0);
  for (const name of ['Welcome', 'Login', 'Profile']) {
    await expect(errorPage.appHeading(name)).toHaveCount(0);
  }
}
```

"The page is not blank" is covered by the visible error heading.

## Test design per case

### `config.spec.ts` (TK-42)

| Case | Approach |
| --- | --- |
| TC-CONFIG-01 | Request `configStub` (default valid answer). Record `page.on('request')` for path `/config.json`, `goto('/')`, wait for "Welcome", assert the recorded methods equal `['GET']`, **Login** visible, no error heading |
| TC-CONFIG-02 | `configStub.hold()`, `goto('/')`, `expect.poll(requestCount).toBe(1)`, `waitForRender()`, assert no "Welcome", no **Login**, no error; `release()`, assert both appear |
| TC-CONFIG-03 | Two rows (valid then 404; 404 then valid): check the first screen, `configStub.set(second)`, `page.reload()`, check the second screen and `requestCount` 2 |
| TC-CONFIG-04 | No stub. `waitForResponse('/config.json')` around `goto('/')`; status 200; check the URL scheme of `backendUrl` and non-empty Auth0 fields; "Welcome" visible |
| TC-CONFIG-09 | `request.get('/config.json')`, collect key names recursively (arrays included), filter by `/secret\|password\|token\|privatekey/i`, expect `[]`. Only key names can appear in a failure |

### `config-errors.spec.ts` (TK-43)

Each case is a `test.describe` with a loop over its rows; the row label is part of the title.

| Case | Rows | Stub |
| --- | --- | --- |
| TC-CONFIG-05 | 404, 500, aborted | `set({ status })` or `abort()` |
| TC-CONFIG-06 | empty, truncated JSON, HTML page | `set({ status: 200, body })`, string sent raw |
| TC-CONFIG-07 | no `backendUrl`, `""`, `"not-a-url"`, no `clientId` | `set` with a `structuredClone` of `validConfig` changed in one way |
| TC-CONFIG-08 | `/#/login`, `/#/profile`, `/#/nope` | `set({ status: 404 })`; also no "Not found" heading |

That is 13 error-row tests.

## Verification

- **Green run:** `npm run test:e2e:public` against the frontend on `http://localhost:5173`
  (the Compose stack or `pnpm dev`). No backend or credentials needed.
- **Repeat:** `--repeat-each=5` to catch timing flakiness, mainly TC-CONFIG-02.
- **TK-42 "Rendering too early is caught":** copy `frontend/` to a temporary folder outside
  the repository, make the copy render the app before `loadConfig()` resolves, serve it on
  another port and run TC-CONFIG-02 with `APP_BASE_URL` pointing at it. It must fail. The
  repository's frontend is not touched.

No property-based tests: these are fixed, designed cases with listed data rows.

## Risks and open points

- TC-CONFIG-04 and 09 check whatever is served: under Compose that is `docker/config.json`,
  under `pnpm dev` it is `frontend/public/config.json`.
- The test design leaves open which other fields are required and what the error screen says.
  The tests assert only what the cases list.
- TC-CONFIG-02 proves absence at one moment (request seen, two frames painted). A page that
  rendered much later, but still before the release, would not be caught.
- Pages are lazy loaded, so in the too-early run the "Welcome" absence check passed before the
  page chunk arrived; the top bar **Login** check is what failed the test.
- The README requires Node 26; this machine has Node 22. The tests have run on it, but it is
  not the supported version.
