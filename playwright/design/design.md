# Playwright: design

Project layout, authentication, shared code and the steps for adding a test. Purpose is in
[product.md](product.md), stack and configuration in [tech.md](tech.md).

The project is scaffolded (TK-33): configuration, `src/config/env.ts`,
`src/auth/auth.paths.ts` and the folders exist. Lint and format files are in place (TK-34).
Built in TK-35: `BaseClient`, `HealthClient`, the `publicApi` and `healthClient` fixtures and
`tests/api/public/health.spec.ts`. Built in TK-37: `PathClient` (`path.client.ts`), the
`pathClient` fixture, the shared assertion `expectNotFound` (`assertions/not-found.ts`) and
`tests/api/public/not-found.spec.ts`. Built in TK-38 to TK-40: `PathClient.send`, `CorsClient`
and the `corsClient` fixture, `expectNoCorsAllowHeaders`, the second-backend fixture and
the CORS specs. Built in TK-53: `HelloClient`, the `helloClient` fixture,
`tests/api/public/hello.spec.ts` and the `startBackend` fixture. Built in TK-57: `GreetingClient`,
the `greetingClient` fixture, `assertions/unauthorized.ts`, `builders/jwt.ts` and
`tests/api/public/greeting-auth.spec.ts`; and the login `setup`
spec with `tests/api/secured/greeting.spec.ts`. Built in TK-41 to TK-45: `ui.fixture.ts` with the
`configStub` fixture, the `TopBar`, `AppShellPage` and `ConfigErrorPage` objects, the
`expectConfigError` assertion, `test-data/config/valid.json`, `relativeLuminance`
(`ui/color.ts`) and the FT-2 E2E specs (config, app shell, theme). Built in TK-55: the
`helloStub` fixture, the `LandingPage` object and `tests/e2e/public/landing.spec.ts`. Built in TK-59: the Auth0 stub
(`fixtures/auth0.stub.ts`), the `auth0Stub`, `secondVisitor` and `loginPage` fixtures, the `LoginPage`
object and the public and secured `login.spec.ts`. Built in TK-61: hidden-request answers in the
Auth0 stub, the `returningVisitor` fixture, `ui/flows/` and the public and secured
`silent-login.spec.ts`. Built in TK-63: the `greetingStub` and `signedIn` fixtures,
`TopBar.profile()` and the public and secured `signed-in-landing.spec.ts`. Built in TK-65: the
`ProfilePage` object, the `profilePage` fixture, `signInOnAuth0` in `ui/flows/` and the public and
secured `profile-guard.spec.ts`. Built in TK-67: ID token claims in the Auth0 stub
(`onTokenSuccess(claims)`, `signedIn(claims)`), the card locators of `ProfilePage` and the public and
secured `profile.spec.ts`.

## Table of contents

- [Project layout](#project-layout)
- [Layout rules](#layout-rules)
- [Authentication](#authentication)
- [Shared code](#shared-code)
- [Writing tests](#writing-tests)
- [Adding a test case](#adding-a-test-case)
- [Limitations](#limitations)

## Project layout

```text
playwright/
├── README.md                       # purpose, how to build and run
├── design/                         # product.md, tech.md, design.md (these files)
├── test-cases/                     # map: docs/test case -> spec file -> status
│   ├── README.md
│   ├── functional/README.md        # functional (API) cases -> tests/api/
│   └── e2e/README.md               # end-to-end cases -> tests/e2e/
├── playwright.config.ts            # projects: setup, api-public, api-auth, e2e-public, e2e-auth
├── package.json
├── package-lock.json
├── tsconfig.json
├── eslint.config.mjs
├── .prettierrc
├── .prettierignore
├── .editorconfig
├── .nvmrc
├── .env.example
├── .gitignore                      # node_modules/, .auth/, .env, test-results/, playwright-report/, results/
│
├── src/                            # shared code, no tests here
│   ├── config/
│   │   └── env.ts                  # typed, lazily validated environment variables
│   ├── auth/
│   │   ├── auth.paths.ts           # paths of .auth/user.json and .auth/tokens.json
│   │   ├── pkce.ts                 # code_verifier, code_challenge, state
│   │   └── token.store.ts          # save, load and expiry check for the captured token
│   ├── api/
│   │   ├── clients/                # one client per resource
│   │   │   ├── base.client.ts
│   │   │   ├── health.client.ts
│   │   │   ├── hello.client.ts
│   │   │   ├── greeting.client.ts
│   │   │   ├── cors.client.ts      # preflight(path, origin)
│   │   │   └── path.client.ts      # any method, the path is the test data
│   │   ├── flows/                  # steps shared by specs: logIn, browserStorage
│   │   ├── assertions/             # checks shared by specs
│   │   │   ├── cors.ts             # expectNoCorsAllowHeaders
│   │   │   ├── not-found.ts        # expectNotFound: the 404 ERR_NOT_FOUND response
│   │   │   └── unauthorized.ts     # expectTokenRequired, expectIllegalToken: the two 401s
│   │   ├── schemas/                # response contracts (zod), optional
│   │   └── builders/               # request and test data builders
│   │       └── jwt.ts              # JWTs our tenant did not sign, all to be rejected
│   ├── ui/
│   │   ├── color.ts                # relativeLuminance: is a background light or dark
│   │   ├── pages/                  # Page Objects
│   │   │   ├── app-shell.page.ts   # headings of the app layout
│   │   │   ├── config-error.page.ts
│   │   │   ├── auth0-login.page.ts # Auth0 Universal Login
│   │   │   ├── landing.page.ts
│   │   │   ├── login.page.ts       # the app's /#/login
│   │   │   └── profile.page.ts
│   │   ├── components/             # reusable widgets
│   │   │   └── top-bar.ts
│   │   └── assertions/             # checks shared by specs
│   │       └── config-error.ts     # expectConfigError: the error screen, nothing of the app
│   └── fixtures/
│       ├── api.fixture.ts          # publicApi, tokens, typed clients, pathClient
│       ├── auth0.stub.ts           # a stand-in Auth0 tenant for the public E2E tests
│       ├── ui.fixture.ts           # page objects, configStub, helloStub, validConfig
│       └── second-backend.fixture.ts  # startBackend: a backend with its own settings
│
├── tests/
│   ├── setup/
│   │   └── auth.setup.ts           # Auth0 login (PKCE) -> .auth/user.json + .auth/tokens.json
│   ├── api/                        # FUNCTIONAL tests (tag @api)
│   │   ├── public/                 # no token
│   │   │   ├── health.spec.ts
│   │   │   ├── greeting-auth.spec.ts   # 401, methods and CORS of the private greeting
│   │   │   ├── cors.spec.ts
│   │   │   ├── cors-origins.spec.ts
│   │   │   └── not-found.spec.ts
│   │   └── secured/                # with a JWT
│   │       └── greeting.spec.ts
│   └── e2e/                        # END-TO-END tests (tag @e2e)
│       ├── public/                 # anonymous visitor
│       │   ├── app-shell.spec.ts
│       │   ├── config.spec.ts
│       │   ├── config-errors.spec.ts
│       │   ├── theme.spec.ts
│       │   ├── landing.spec.ts
│       │   ├── login.spec.ts       # Auth0 stubbed
│       │   ├── silent-login.spec.ts  # Auth0 stubbed; also Firefox, WebKit
│       │   ├── signed-in-landing.spec.ts  # Auth0 and /greeting stubbed
│       │   ├── profile-guard.spec.ts  # Auth0 stubbed
│       │   └── profile.spec.ts     # Auth0 stubbed, with ID token claims
│       └── secured/                # signed-in user
│           ├── login.spec.ts       # logs in through the app
│           ├── silent-login.spec.ts  # also Firefox, WebKit
│           ├── signed-in-landing.spec.ts
│           ├── profile-guard.spec.ts
│           └── profile.spec.ts
│
├── test-data/                      # static JSON payloads and files
│   ├── config/valid.json           # the valid config.json of the FT-2 test design
│   └── images/pixel.png            # the profile picture of TC-PROF-03
└── .auth/                          # generated at runtime, never committed
    ├── user.json                   # browser storageState
    └── tokens.json                 # access_token, expires_at
```

## Layout rules

| Put this                                            | Here                                                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| A test                                              | `tests/api/` or `tests/e2e/`, one spec file per resource or page                                   |
| Anything two specs share                            | `src/`                                                                                             |
| A locator                                           | A Page Object in `src/ui/`, not in the spec                                                        |
| An API path or request shape                        | A client in `src/api/clients/`                                                                     |
| An expected response that several specs check       | A shared assertion in `src/api/assertions/`, so the expected body is written once                  |
| The test case to spec mapping                       | `test-cases/`                                                                                      |
| The test case itself (steps, data, expected result) | `docs/test/<FT-id>/test-cases/`, never here                                                        |
| A unit test or tooling case document                | `docs/test/<FT-id>/unit-tests/`, not mapped in `test-cases/`, because Playwright does not run them |

**The folder decides whether a test needs credentials.** Only the `api-auth` and `e2e-auth`
projects depend on `setup`, so running public tests never triggers a login. A test that
checks the `401` for a missing or illegal token needs no credentials and goes in `public/`.

A generic client may take the path as input when the path is the test data, as in the
not-found tests, where the paths are the cases. Every other client keeps its path inside.

## Authentication

Secured tests use the OAuth 2.0 Authorization Code flow with PKCE against Auth0, the same
flow the frontend uses. The `setup` project logs in **once** per run and plays the client's
part itself, so it does not need the frontend (DEC-30).

```text
tests/setup/auth.setup.ts
  1. make a code_verifier, its code_challenge (S256) and a state        src/auth/pkce.ts
  2. open https://<AUTH0_DOMAIN>/authorize with client_id, audience,
     redirect_uri=<APP_BASE_URL>/ and the challenge
  3. fill user name and password on Universal Login                     auth0-login.page.ts
     (accept the consent page if Auth0 shows one)
  4. Auth0 redirects to <APP_BASE_URL>/?code=...  -> read the code from that request
  5. POST code + verifier to /oauth/token  (public client, no secret)
  6. save .auth/tokens.json  (access token, ID token, expiry)  -> used by api-auth
  7. save .auth/user.json    (Auth0 session cookies)           -> for e2e-auth
```

- The user name and password are set on their fields with `evaluate`, not `fill`: Playwright writes filled values
  into reports and error messages. The `setup` project records no trace or screenshot.
- `tests/api/secured/` reads the tokens through the `tokens` fixture.
- The suite does not refresh tokens. When one has expired, run again.

The login and logout tests (FT-8) do not use this session. They start with an empty
`storageState` and log in through the app, with trace, video and screenshot off. The public
login tests use `auth0.stub.ts`, which is installed on the browser context because the SDK
calls `/oauth/token` from a web worker.

The silent-login tests (FT-13) add two things. A returning visitor is one cookie, the SDK's hint
(`returningVisitor()`). The stub answers the hidden `/authorize` request
(`response_mode=web_message`) with `onSilentAuthorize`, and can leave it open with `holdSilent`.
Log in and storage reading live in `src/ui/flows/`, shared with the login tests.

A public test gets a signed-in user with `signedIn()` (hint cookie, silent answer, stub
tokens), and must stub `/greeting` too (`greetingStub`): the real backend rejects a stub token,
and the app then signs out. The greeting request is preflighted, so the route stubs answer
`OPTIONS`.

Typing into Auth0 uses `evaluate`, not `fill`, for the user name as well as the password:
filled values appear in the reports.

The SDK writes `appState.returnTo` into the address after a callback: TC-SILENT-08 checks the
final URL for that reason.

What this means for the other E2E tests, now that silent login (FT-13) exists:

- `user.json` holds cookies only, no app tokens. The app signs in again by itself through
  **silent login** (FT-13). The "is authenticated" hint cookie of the SDK is set by the app,
  so the E2E setup may have to log in through the app instead.
- Silent login runs on the landing and login pages only. A secured test starts at `/`, waits
  until the top bar shows **Logout**, then navigates by clicking. `page.goto` reloads the app
  and drops the tokens.
- If the browser blocks the cookies silent login needs, use the mitigation in
  [design.md](../../.kiro/steering/design.md). Never switch the app to `localStorage` to
  make a test pass: tokens stay in memory (REQ-NFR-01).

## Shared code

### `src/config/env.ts`

Typed environment variables. It loads `playwright/.env` when it exists; variables already set
(for example CI secrets) win. Each Auth0 value is a getter that fails with the variable name,
so it is checked only when used and public tests run without credentials.

### `src/auth/`

| File             | Holds                                                              |
| ---------------- | ------------------------------------------------------------------ |
| `auth.paths.ts`  | `.auth/user.json` and `.auth/tokens.json`                          |
| `pkce.ts`        | `randomText()` and `codeChallenge(verifier)`                       |
| `token.store.ts` | `saveTokens`, `loadTokens` (fails when missing or about to expire) |

The login itself is [tests/setup/auth.setup.ts](../tests/setup/auth.setup.ts).

### Page Objects

```ts
import type { Page } from '@playwright/test';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/#/login');
  }

  async startLogin(): Promise<void> {
    // The top bar has a Login button too, so look inside the page content.
    await this.page.getByRole('main').getByRole('button', { name: 'Login' }).click();
  }
}
```

`Auth0LoginPage` ([auth0-login.page.ts](../src/ui/pages/auth0-login.page.ts)) handles Universal
Login, including "identifier first" tenants and the consent page.

### `src/api/clients/`

```ts
import type { APIRequestContext } from '@playwright/test';

export abstract class BaseClient {
  constructor(protected readonly api: APIRequestContext) {}
}
```

```ts
import { BaseClient } from './base.client';

export class GreetingClient extends BaseClient {
  get(options?: GreetingRequestOptions) {
    return this.api.get('/backend/v0/greeting', options);
  }
}
```

`HealthClient.get(options?: HealthRequestOptions)` takes optional per-request `headers` and
`params` (both `Record<string, string>`), so a test can send extra input without building its
own request. The path stays in the client.

```ts
import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface HealthRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

export class HealthClient extends BaseClient {
  get(options?: HealthRequestOptions): Promise<APIResponse> {
    return this.api.get('/backend/v0/health', options);
  }
}
```

`PathClient.get(path, options?)` sends a `GET` to the path exactly as given and does not
follow redirects, so a redirect shows up as the response instead of being hidden.

```ts
import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface PathRequestOptions {
  headers?: Record<string, string>;
}

export class PathClient extends BaseClient {
  get(path: string, options?: PathRequestOptions): Promise<APIResponse> {
    return this.api.get(path, { ...options, maxRedirects: 0 });
  }
}
```

### `src/fixtures/api.fixture.ts`

Built: `publicApi`, `healthClient`, `helloClient`, `pathClient`, `corsClient`, `greetingClient`
and the worker fixture `tokens`. A secured test sets the `Authorization` header itself, because
the token is its test data.

```ts
export const test = base.extend<TestFixtures, WorkerFixtures>({
  // Read once per worker, and only if a test asks for it.
  tokens: [
    async ({}, use) => {
      await use(loadTokens());
    },
    { scope: 'worker' },
  ],

  publicApi: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
    await use(context);
    await context.dispose();
  },

  greetingClient: async ({ publicApi }, use) => {
    await use(new GreetingClient(publicApi));
  },
});
```

Fixtures load lazily: a test that does not ask for `tokens` never reads `tokens.json`.

### `src/fixtures/second-backend.fixture.ts`

Some cases need a backend with other settings: two allowed origins (`TC-CORS-05`) or another
`APP_NAME` (`TC-HELLO-02` to `04`).

| Fixture                  | Scope  | Does                                                                            |
| ------------------------ | ------ | ------------------------------------------------------------------------------- |
| `backendBinary`          | worker | Builds `./cmd/backend` once into a temporary folder; `null` without Go          |
| `startBackend(settings)` | test   | Starts the binary on a free port, returns its base URL, stops it after the test |

`APP_NAME`, `CORS_ALLOWED_ORIGINS`, `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` are removed from the
inherited environment before the settings are added, so "not set" is really not set. The two
Auth0 settings then get placeholders (TK-56 makes them required); no token is sent, so Auth0
is never contacted. The working directory is the temporary
folder, so `backend/.env` is not read. The tests still check the backend only over HTTP.

It is a fixture and not Playwright's `webServer`: `webServer` starts for every run, E2E
included, and a failure there stops all tests. Without Go `backendBinary` is `null` and the tests are
skipped; with `CI` set the fixture fails, so CI cannot lose the cases silently.

`PathClient.send(method, path, options)` sends any method; `CorsClient.preflight` sends the
`OPTIONS` request a browser sends before a cross-origin call.

### `src/fixtures/ui.fixture.ts`

Built now: the `configStub`, `helloStub`, `topBar`, `appShellPage`, `configErrorPage` and
`landingPage` fixtures, the typed `validConfig` and `welcomeMessage`. Both stubs are one route
stub: `configStub` answers `GET /config.json`, and `helloStub` answers `/backend/v0/hello` on
any host, with the CORS header for `APP_BASE_URL`. Each offers, for one test:

| Call                       | Effect                                       |
| -------------------------- | -------------------------------------------- |
| `set({ status, body })`    | An object is sent as JSON, a string as it is |
| `hold()`, `release()`      | Keep requests unanswered, then answer them   |
| `abort()`                  | Fail requests like a lost connection         |
| `requests`, `requestCount` | Method, URL and headers of the requests seen |

A test that does not request a stub reaches the real file or backend. Page
fixtures for later features are added the same way: a class in `ui/pages/` and a fixture that
constructs it, as `profilePage` does.

## Writing tests

Every test title starts with its test case ID and ends with its suite tag.

### Functional, public

```ts
// tests/api/public/health.spec.ts
import { test, expect } from '../../../src/fixtures/api.fixture';

test('TC-HEALTH-04 health check returns 200 UP @api', async ({ healthClient }) => {
  const response = await healthClient.get();

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const body = (await response.json()) as { status: string };
  expect(body).toStrictEqual({ status: 'UP' });
});

// TC-HEALTH-05: one test case with four data rows, looped inside test.describe.
// Each title keeps the case ID and names the row.
const credentialRows: { label: string; headers: Record<string, string> }[] = [
  { label: 'no Authorization header', headers: {} },
  { label: 'Authorization Bearer abc', headers: { Authorization: 'Bearer abc' } },
  { label: 'Authorization empty Bearer', headers: { Authorization: 'Bearer ' } },
  { label: 'Authorization Basic', headers: { Authorization: 'Basic dXNlcjpwYXNz' } },
];

test.describe('TC-HEALTH-05 health check needs no credentials', () => {
  for (const { label, headers } of credentialRows) {
    test(`TC-HEALTH-05 health check needs no credentials: ${label} @api`, async ({
      healthClient,
    }) => {
      const response = await healthClient.get({ headers });

      expect(response.status()).toBe(200);
      expect((await response.json()) as { status: string }).toStrictEqual({ status: 'UP' });
    });
  }
});
```

`TC-HEALTH-06` follows the same pattern with `params` (`verbose=1`) and `headers`
(`Accept: application/xml`) rows.

```ts
// tests/api/public/not-found.spec.ts
import { expectNotFound } from '../../../src/api/assertions/not-found';
import { test } from '../../../src/fixtures/api.fixture';

// TC-ERR-16: one test case with several paths, looped inside test.describe.
const unknownPaths = ['/backend/v0/nope', '/backend', '/backend/'];

test.describe('TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND', () => {
  for (const path of unknownPaths) {
    test(`TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND: GET ${path} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.get(path));
    });
  }
});
```

`expectNotFound` checks the status, the content type and the whole error body. The body is
written only in `src/api/assertions/not-found.ts`, so the spec does not repeat it.

### Functional, secured

```ts
// tests/api/secured/greeting.spec.ts
test('TC-GREET-01 a valid Auth0 access token is accepted @api', async ({
  greetingClient,
  tokens,
}) => {
  const headers = { Authorization: `Bearer ${tokens.accessToken}` };

  const response = await greetingClient.get({ headers });

  expect(response.status()).toBe(200);
});
```

### E2E, public

```ts
// tests/e2e/public/profile-guard.spec.ts (shortened)
test('TC-GUARD-01 a visitor is redirected from Profile to Login @e2e', async ({
  page,
  profilePage,
  loginPage,
}) => {
  await profilePage.goto();

  await expect(loginPage.heading).toBeVisible();
  await expect(page).toHaveURL(/\/#\/login$/);
});
```

### E2E, secured

```ts
// tests/e2e/secured/profile-guard.spec.ts (shortened)
test('TC-GUARD-12 log in from the landing page and reload Profile @e2e', async ({
  page,
  profilePage,
  topBar,
}) => {
  await logIn(page);
  await topBar.profile().click();
  await page.reload();

  await expect(profilePage.heading).toBeVisible();
});
```

A test in a `secured/` folder that needs an anonymous browser overrides the session:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

### Personal data in reports

Secured specs turn off trace, video and screenshot, and compare the user's values as booleans so
that no assertion prints them. `playwright.config.ts` also sets `PLAYWRIGHT_NO_COPY_PROMPT`:
otherwise a failure writes a snapshot of the page to `error-context.md`.

## Adding a test case

Design comes first: no test case, no automated test.

1. **Story and AC.** Find the story or task and its Given/When/Then Acceptance Criteria in
   `docs/epics-and-stories/`. No testable AC means stop and raise it.
2. **Design.** Extend `docs/test/<FT-id>/test-design.md` and add one case file in
   `docs/test/<FT-id>/test-cases/`, following
   [testing.md](../../.kiro/steering/testing.md).
3. **Map.** Add the case to [functional](../test-cases/functional/README.md) or
   [e2e](../test-cases/e2e/README.md) with status `Not yet` and the planned spec file.
4. **Choose the folder.** Backend behaviour goes to `tests/api/`, behaviour seen in the
   browser to `tests/e2e/`. Then `public/` or `secured/` by whether it needs credentials.
5. **Automate.** Reuse or add a client or Page Object in `src/`. Title the test
   `TC-<AREA>-<nn> <behaviour> @api` (or `@e2e`). One case is one `test`; a case with several
   data rows may loop inside `test.describe`, keeping the ID in each title.
6. **Run.** `npm run check`, then the suite, for example
   `npx playwright test --project=api-public -g TC-HEALTH-04`.
7. **Update the status** in the same pull request: the mapping row to `Automated`, and the
   case file's `Automated test` field to the spec file.

Test quality rules:

- Tests are independent and can run in any order and in parallel. Each sets up its own data.
- Use web-first assertions (`await expect(locator)...`), never fixed sleeps.
- Use role and accessible-name locators (`getByRole`, `getByLabel`, `getByText`).
- Expected values come from the spec, not from what the app does today.

## Limitations

- **API tests with a token need an Auth0 tenant and test user.** They do not need the
  frontend. A login page with MFA or a CAPTCHA stops the `setup` project.
- **Public client only.** The token exchange sends no client secret, so the Auth0 application
  must be a Single Page Application.
- **Stack not running.** FT-7 requires a fast, clear failure. Add a reachability check when
  that feature is built.
- **CI** workflows for Playwright are not built yet.
