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
`tests/api/public/hello.spec.ts` and the `startBackend` fixture. Built in TK-41 to TK-45: `ui.fixture.ts` with the
`configStub` fixture, the `TopBar`, `AppShellPage` and `ConfigErrorPage` objects, the
`expectConfigError` assertion, `test-data/config/valid.json`, `relativeLuminance`
(`ui/color.ts`) and the FT-2 E2E specs (config, app shell, theme). Built in TK-55: the
`helloStub` fixture, the `LandingPage` object and `tests/e2e/public/landing.spec.ts`. Still missing: `token.store.ts`, the other Page Objects, the `setup` spec, the secured
tests and the secured fixtures. The code for those is the pattern
to follow when they are built; adjust selectors to what the app and the Auth0 pages really
render.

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
│   │   └── token.store.ts          # save, load and expiry check for the captured token
│   ├── api/
│   │   ├── clients/                # one client per resource
│   │   │   ├── base.client.ts
│   │   │   ├── health.client.ts
│   │   │   ├── hello.client.ts
│   │   │   ├── greeting.client.ts
│   │   │   ├── cors.client.ts      # preflight(path, origin)
│   │   │   └── path.client.ts      # any method, the path is the test data
│   │   ├── assertions/             # checks shared by specs
│   │   │   ├── cors.ts             # expectNoCorsAllowHeaders
│   │   │   └── not-found.ts        # expectNotFound: the 404 ERR_NOT_FOUND response
│   │   ├── schemas/                # response contracts (zod), optional
│   │   └── builders/               # request and test data builders, when a request has a body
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
│       ├── api.fixture.ts          # publicApi, authApi, accessToken, typed clients, pathClient
│       ├── ui.fixture.ts           # page objects, configStub, helloStub, validConfig
│       └── second-backend.fixture.ts  # startBackend: a backend with its own settings
│
├── tests/
│   ├── setup/
│   │   └── auth.setup.ts           # browser login -> .auth/user.json + .auth/tokens.json
│   ├── api/                        # FUNCTIONAL tests (tag @api)
│   │   ├── public/                 # no token
│   │   │   ├── health.spec.ts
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
│       │   └── landing.spec.ts
│       └── secured/                # signed-in user
│           └── profile.spec.ts
│
├── test-data/                      # static JSON payloads and files
│   └── config/valid.json           # the valid config.json of the FT-2 test design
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

Both secured suites use the OAuth 2.0 Authorization Code flow with PKCE against Auth0, the
same way a user does (DEC-25, proposed). The `setup` project logs in **once** per run.

```text
tests/setup/auth.setup.ts (browser)
  1. open APP_BASE_URL/#/login and click Login  -> SPA redirects to Auth0 /authorize
  2. fill user name and password on Universal Login
  3. Auth0 redirects back with ?code=...
  4. SPA POSTs code + PKCE verifier to /oauth/token   <- setup captures this response
  5. save .auth/tokens.json  (access_token, expires_at)  -> used by api-auth
  6. save .auth/user.json    (storageState)              -> used by e2e-auth
```

The setup reads the `/oauth/token` **network response**, so it works although the app keeps
tokens only in memory.

What this means for E2E tests:

- `user.json` holds cookies (the Auth0 session and the SDK's "is authenticated" hint), no
  tokens. The app signs in again by itself through **silent login** (FT-13), so `e2e-auth`
  needs FT-13 to work.
- Silent login runs on the landing and login pages only. A secured test starts at `/`, waits
  until the top bar shows **Logout**, then navigates by clicking. `page.goto` reloads the app
  and drops the tokens.
- If the browser blocks the cookies silent login needs, use the mitigation in
  [design.md](../../.kiro/steering/design.md). Never switch the app to `localStorage` to
  make a test pass: tokens stay in memory (REQ-NFR-01).

The suite does not refresh tokens. Refresh token rotation is on, so parallel workers reusing
one refresh token would trigger Auth0's reuse detection. Keep the test tenant's access token
lifetime longer than a full run; when a token has expired, run again.

## Shared code

### `src/config/env.ts`

```ts
// Load playwright/.env when it exists. Variables already set (for example CI secrets) win.
// A missing file is fine: public tests need no credentials.
try {
  process.loadEnvFile();
} catch {
  // no .env file
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

// Getters: a value is checked only when used, so public tests run without credentials.
export const env = {
  get appBaseUrl() {
    return process.env.APP_BASE_URL ?? 'http://localhost:5173';
  },
  get apiBaseUrl() {
    return process.env.API_BASE_URL ?? 'http://localhost:8000';
  },
  get tokenUrl() {
    return `https://${required('AUTH0_DOMAIN')}/oauth/token`;
  },
  get clientId() {
    return required('AUTH0_CLIENT_ID');
  },
  get username() {
    return required('AUTH0_TEST_USERNAME');
  },
  get password() {
    return required('AUTH0_TEST_PASSWORD');
  },
};
```

### `src/auth/auth.paths.ts` and `token.store.ts`

```ts
export const STORAGE_STATE = '.auth/user.json';
export const TOKENS_FILE = '.auth/tokens.json';
```

```ts
import fs from 'node:fs';
import path from 'node:path';
import { TOKENS_FILE } from './auth.paths';

export interface TokenResponse {
  access_token: string;
  expires_in: number; // seconds
}

export interface StoredTokens {
  access_token: string;
  expires_at: number; // epoch ms
}

export function saveTokens(raw: TokenResponse): void {
  const tokens: StoredTokens = {
    access_token: raw.access_token,
    expires_at: Date.now() + raw.expires_in * 1000,
  };
  fs.mkdirSync(path.dirname(TOKENS_FILE), { recursive: true });
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens, null, 2));
}

export function loadAccessToken(skewMs = 60_000): string {
  if (!fs.existsSync(TOKENS_FILE)) {
    throw new Error(`${TOKENS_FILE} not found. Run a project that depends on "setup".`);
  }
  const tokens = JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf-8')) as StoredTokens;
  if (Date.now() > tokens.expires_at - skewMs) {
    throw new Error('Access token expired. Run the tests again to log in afresh.');
  }
  return tokens.access_token;
}
```

### `tests/setup/auth.setup.ts`

```ts
import { test as setup, expect } from '@playwright/test';
import { env } from '../../src/config/env';
import { STORAGE_STATE } from '../../src/auth/auth.paths';
import { saveTokens, type TokenResponse } from '../../src/auth/token.store';
import { Auth0LoginPage } from '../../src/ui/pages/auth0-login.page';
import { LoginPage } from '../../src/ui/pages/login.page';

setup('log in through the Authorization Code flow', async ({ page }) => {
  // Start listening BEFORE triggering the login
  const tokenResponse = page.waitForResponse(
    (res) => res.url() === env.tokenUrl && res.request().method() === 'POST' && res.ok(),
  );

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.startLogin();
  await new Auth0LoginPage(page).login(env.username, env.password);

  // Back in the app and signed in
  await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();

  saveTokens((await (await tokenResponse).json()) as TokenResponse);
  await page.context().storageState({ path: STORAGE_STATE });
});
```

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

```ts
import type { Page } from '@playwright/test';

export class Auth0LoginPage {
  constructor(private readonly page: Page) {}

  async login(username: string, password: string): Promise<void> {
    // Auth0 owns this page, so ids are used; adjust to the tenant's template.
    await this.page.locator('#username').fill(username);
    await this.page.locator('#password').fill(password);
    await this.page.getByRole('button', { name: 'Continue', exact: true }).click();
  }
}
```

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
  get() {
    return this.api.get('/backend/v0/greeting');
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

Built now: `publicApi`, `healthClient` and `pathClient`. Later work (needs `token.store.ts` and the `setup`
spec): `authApi`, `accessToken` and `greetingClient`. The code below shows the target state.

```ts
import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { env } from '../config/env';
import { loadAccessToken } from '../auth/token.store';
import { GreetingClient } from '../api/clients/greeting.client';
import { HealthClient } from '../api/clients/health.client';
import { PathClient } from '../api/clients/path.client';

type TestFixtures = {
  publicApi: APIRequestContext; // no Authorization header
  healthClient: HealthClient; // built on publicApi
  pathClient: PathClient; // built on publicApi, any path
  authApi: APIRequestContext; // later: Authorization: Bearer <JWT>
  greetingClient: GreetingClient; // later: built on authApi
};

type WorkerFixtures = {
  accessToken: string; // later: read once per worker, only if a test needs it
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  accessToken: [
    async ({}, use) => {
      await use(loadAccessToken());
    },
    { scope: 'worker' },
  ],

  publicApi: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
    await use(context);
    await context.dispose();
  },

  authApi: async ({ playwright, accessToken }, use) => {
    const context = await playwright.request.newContext({
      baseURL: env.apiBaseUrl,
      extraHTTPHeaders: { Authorization: `Bearer ${accessToken}` },
    });
    await use(context);
    await context.dispose();
  },

  healthClient: async ({ publicApi }, use) => {
    await use(new HealthClient(publicApi));
  },

  pathClient: async ({ publicApi }, use) => {
    await use(new PathClient(publicApi));
  },

  greetingClient: async ({ authApi }, use) => {
    await use(new GreetingClient(authApi));
  },
});

export { expect };
```

Fixtures load lazily: a test that uses only `publicApi` never reads `tokens.json`.

### `src/fixtures/second-backend.fixture.ts`

Some cases need a backend with other settings: two allowed origins (`TC-CORS-05`) or another
`APP_NAME` (`TC-HELLO-02` to `04`).

| Fixture                  | Scope  | Does                                                                            |
| ------------------------ | ------ | ------------------------------------------------------------------------------- |
| `backendBinary`          | worker | Builds `./cmd/backend` once into a temporary folder; `null` without Go          |
| `startBackend(settings)` | test   | Starts the binary on a free port, returns its base URL, stops it after the test |

`APP_NAME` and `CORS_ALLOWED_ORIGINS` are removed from the inherited environment before the
settings are added, so "not set" is really not set. The working directory is the temporary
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
fixtures for later features are added the same way:

```ts
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../ui/pages/login.page';
import { ProfilePage } from '../ui/pages/profile.page';

type Pages = { loginPage: LoginPage; profilePage: ProfilePage };

export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
});

export { expect };
```

## Writing tests

Every test title starts with its test case ID and ends with its suite tag. The examples with
a `TC-GREET` or `TC-PROF` ID use placeholders: those test cases are not written yet.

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
import { test, expect } from '../../../src/fixtures/api.fixture';

test('TC-GREET-01 valid token returns a greeting @api', async ({ greetingClient }) => {
  const response = await greetingClient.get();

  expect(response.status()).toBe(200);
  expect(await response.json()).toStrictEqual({ message: 'Hello Test Student' });
});
```

### E2E, public

```ts
// tests/e2e/public/profile.spec.ts
import { test, expect } from '../../../src/fixtures/ui.fixture';

test('TC-PROF-01 visitor opening the profile page is sent to login @e2e', async ({ page }) => {
  await page.goto('/#/profile');

  await expect(page).toHaveURL(/\/#\/login$/);
});
```

### E2E, secured

```ts
// tests/e2e/secured/profile.spec.ts
import { test, expect } from '../../../src/fixtures/ui.fixture';

test('TC-PROF-02 signed-in user can open the profile page @e2e', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible(); // silent login done

  await page.getByRole('link', { name: 'Profile' }).click();

  await expect(page.getByText('test.student@example.com')).toBeVisible();
});
```

A test in a `secured/` folder that needs an anonymous browser overrides the session:

```ts
test.use({ storageState: { cookies: [], origins: [] } });
```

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

- **API tests with a token need the frontend running**, because the token comes from a
  browser login. Public API tests need only the backend.
- **Backend-for-frontend apps** exchange the code on the server, so this capture would find
  nothing. This app is a SPA; if that changes, choose another token source.
- **Stack not running.** FT-7 requires a fast, clear failure. Add a reachability check when
  that feature is built.
- **CI** workflows for Playwright are not built yet.
