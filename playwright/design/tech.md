# Playwright: tech stack

Source of truth for the test project's technology, configuration and tooling. Layout and
code patterns are in [design.md](design.md).

The project is scaffolded (TK-33): `package.json`, `tsconfig.json`, `playwright.config.ts`,
`.env.example`, `.gitignore` and the folders exist. Lint and format are in place (TK-34):
`eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.editorconfig` and the `lint`,
`lint:fix`, `format`, `format:check` and `check` scripts. The health client, the public API
fixtures and the first test, `tests/api/public/health.spec.ts` (TK-35), are built. The login and logout E2E tests
(TK-59) are built. Still missing:

- The E2E tests of the signed-in pages (they need FT-11, FT-12 and FT-13).

Installed versions (lockfile): `@playwright/test` 1.66.0, `typescript` 6.0.3 (pinned `~6.0.3`,
see [TypeScript version](#typescript-version)), `dotenv` 18.0.10, `@types/node` 26.6.12,
`eslint` 9.39.5, `typescript-eslint` 8.75.0, `eslint-plugin-playwright` 2.12.2,
`prettier` 3.10.2, `eslint-config-prettier` 10.2.0. `package.json` sets `"private": true` and
`"type": "module"`.

`npx playwright test --list` exits 1 with "No tests found" when no spec matches. Use
`--pass-with-no-tests` to exit 0 on an empty selection. A broken configuration still exits
non-zero with its own message.

## Table of contents

- [Stack](#stack)
- [Environment variables](#environment-variables)
- [Playwright configuration](#playwright-configuration)
- [Scripts](#scripts)
- [TypeScript](#typescript)
- [TypeScript version](#typescript-version)
- [Lint](#lint)
- [Code formatting](#code-formatting)

## Stack

| Area             | Choice                                                                             | Notes                                                                 |
| ---------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Runtime          | Node.js 26 LTS, pinned in `.nvmrc` and `engines`                                   | Same version as the frontend (DEC-18)                                 |
| Language         | TypeScript, strict                                                                 |                                                                       |
| Test runner      | `@playwright/test` 1.x                                                             | Exact version fixed by the lockfile                                   |
| Browser          | Chromium; Firefox and WebKit for silent login                                      | Add more browsers only with a reason                                  |
| Package manager  | npm, `package-lock.json` committed                                                 | `npm ci` in CI                                                        |
| Environment file | `dotenv` (config) and `process.loadEnvFile` (`env.ts`)                             | Load `playwright/.env` when it exists; real environment variables win |
| Response schemas | `zod` (optional)                                                                   | Only where a contract check needs more than a few `expect`s           |
| Lint             | ESLint 9 flat config, `typescript-eslint` (type-aware), `eslint-plugin-playwright` | Catches missing `await` and brittle tests                             |
| Format           | Prettier + `.editorconfig` + root `.gitattributes`                                 | Same style as the frontend                                            |
| Type check       | `tsc --noEmit`                                                                     | Playwright itself does not type check                                 |

Keep dependencies few: this code is read by students.

## Environment variables

`playwright/.env.example` is committed with placeholders; `playwright/.env` never is.

```dotenv
# Targets (these are the defaults, the local stack)
APP_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:8000

# Auth0, only needed for the secured suites
AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_CLIENT_ID=
# The API identifier, the same value as in backend/.env
AUTH0_AUDIENCE=

# Test user (TK-28)
AUTH0_TEST_USERNAME=
AUTH0_TEST_PASSWORD=

# Corporate proxy: must be a real PEM path (an empty value does not work)
# NODE_EXTRA_CA_CERTS=/path/to/corporate-root-ca.pem
```

- `AUTH0_CLIENT_ID` is the SPA's client ID (public, TK-26). The suite needs no client secret.
- In CI the user name and password are GitHub Actions secrets with the same names.
- `API_BASE_URL` has no path: tests write `/backend/v0/...` in full, so not-found cases can
  target any path.

## Playwright configuration

`playwright.config.ts` defines five projects, plus four for the silent-login files in other
browsers:

| Project      | Folder               | Needs                              | Depends on |
| ------------ | -------------------- | ---------------------------------- | ---------- |
| `setup`      | `tests/setup/`       | Auth0 test user (no frontend)      | none       |
| `api-public` | `tests/api/public/`  | backend                            | none       |
| `api-auth`   | `tests/api/secured/` | backend, Auth0 test user           | `setup`    |
| `e2e-public` | `tests/e2e/public/`  | frontend, backend                  | none       |
| `e2e-auth`   | `tests/e2e/secured/` | frontend, backend, Auth0 test user | `setup`    |

`e2e-public-firefox`, `e2e-public-webkit`, `e2e-auth-firefox` and `e2e-auth-webkit` run only
`silent-login.spec.ts`: cookie rules differ per browser engine (FT-13). `npm run
test:e2e:browsers` runs them; plain `npm test` also needs both browsers installed.

`api-public` also needs Go for `TC-CORS-05` and `TC-HELLO-02` to `04`, which start a second backend
(see [design.md](design.md)).

The `e2e-public` specs need only the frontend: they stub `config.json` and `/hello`.

```ts
import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE } from './src/auth/auth.paths';
import { env } from './src/config/env';

const api = { baseURL: env.apiBaseUrl };

const ui = {
  ...devices['Desktop Chrome'],
  baseURL: env.appBaseUrl,
  trace: 'retain-on-failure' as const,
  screenshot: 'only-on-failure' as const,
};

// The real file also adds the four Firefox and WebKit projects for silent-login.spec.ts.
export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results/junit.xml' }]],
  projects: [
    // 1. Log in once through the browser (Authorization Code flow).
    //    No trace or screenshot: they would record the password.
    {
      name: 'setup',
      testDir: './tests/setup',
      testMatch: /.*\.setup\.ts/,
      use: { ...ui, trace: 'off', screenshot: 'off' },
    },

    // 2. Functional (API) tests, no browser.
    { name: 'api-public', testDir: './tests/api/public', use: api },
    { name: 'api-auth', testDir: './tests/api/secured', use: api, dependencies: ['setup'] },

    // 3. E2E (UI) tests.
    { name: 'e2e-public', testDir: './tests/e2e/public', use: ui },
    {
      name: 'e2e-auth',
      testDir: './tests/e2e/secured',
      use: { ...ui, storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
  ],
});
```

Reports and traces of secured runs contain tokens. Keep them local or in access-controlled
CI artifacts.

## Scripts

```json
{
  "scripts": {
    "test": "playwright test",
    "test:api": "playwright test --project=api-public --project=api-auth",
    "test:api:public": "playwright test --project=api-public",
    "test:e2e": "playwright test --project=e2e-public --project=e2e-auth",
    "test:e2e:public": "playwright test --project=e2e-public",
    "test:e2e:browsers": "playwright test --project=e2e-*-firefox --project=e2e-*-webkit",
    "report": "playwright show-report",
    "lint": "eslint . --max-warnings=0",
    "lint:fix": "eslint . --fix",
    "typecheck": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "check": "npm run format:check && npm run lint && npm run typecheck"
  }
}
```

- Selecting `api-auth` or `e2e-auth` runs `setup` first, because they depend on it.
- `test:api:public` and `test:e2e:public` never log in, so they need no credentials. Use
  them as a smoke check.

## TypeScript

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "preserve",
    "moduleResolution": "bundler",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["node"]
  },
  "include": ["playwright.config.ts", "src", "tests"]
}
```

### TypeScript version

`typescript` is pinned to `~6.0.3` (6.0.3 installed), not 7.0.2. The peer range of
`typescript-eslint` 8.75.0 is `>=4.8.4 <6.1.0`, which excludes TypeScript 7.0.2, and
`npm install` failed with `ERESOLVE`.

Alternatives considered:

- `--force` or `--legacy-peer-deps`: hides the conflict for every package and on every install.
- `overrides` for the peer range: claims support the plugin has not tested.
- A second TypeScript copy under an alias: two compilers, confusing for students.
- TypeScript 5.9: older than needed, no gain over 6.0.
- A canary `typescript-eslint` build: unstable.
- Lint without type information: loses the type-aware rules (for example missing `await`).

Lift condition: when `typescript-eslint` supports TypeScript 7, move `typescript` to 7.x and
drop the `~` pin.

## Lint

`eslint.config.mjs`:

```js
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['playwright-report/', 'test-results/', 'results/', '.auth/'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // Playwright fixtures are written `async ({}, use) => ...`
      'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }],
    },
  },
  { files: ['**/*.mjs'], ...tseslint.configs.disableTypeChecked },
  // `files` comes after the spread, so the config's own `files` cannot override this scope.
  { ...playwright.configs['flat/recommended'], files: ['tests/**/*.ts'] },
  // These wrap the expect calls, so expect-expect must count them as assertions.
  {
    files: ['tests/**/*.ts'],
    rules: {
      'playwright/expect-expect': [
        'warn',
        {
          assertFunctionNames: [
            'expectNotFound',
            'expectConfigError',
            'expectNoCorsAllowHeaders',
            'expectTokenRequired',
            'expectIllegalToken',
          ],
        },
      ],
    },
  },
  prettier, // last: turns off rules that conflict with Prettier
);
```

A shared assertion function that wraps `expect` is invisible to `playwright/expect-expect`,
so a spec that only calls it would be reported as having no assertion. Add each such
function to `assertFunctionNames` (now `expectNotFound`, `expectConfigError`,
`expectNoCorsAllowHeaders`, `expectTokenRequired`, `expectIllegalToken`) instead of turning the rule off.

`.prettierignore` lists `node_modules/`, `playwright-report/`, `test-results/`, `results/`,
`.auth/` and `package-lock.json`. A lint warning fails the check (`--max-warnings=0`). Do not disable a rule without a comment
saying why.

## Code formatting

`.prettierrc`:

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "endOfLine": "lf"
}
```

- LF line endings and 2-space indent, also in `.editorconfig`; the root `.gitattributes`
  already normalises line endings.
- Naming: `kebab-case` files with a role suffix (`*.spec.ts`, `*.setup.ts`, `*.page.ts`,
  `*.client.ts`, `*.fixture.ts`).
- Run `npm run check` before opening a pull request.
