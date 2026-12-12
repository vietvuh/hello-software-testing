# Playwright: tech stack

Source of truth for the test project's technology, configuration and tooling. Layout and
code patterns are in [design.md](design.md).

The suite is not scaffolded yet. The files shown here are the target content for the task
that creates them.

## Table of contents

- [Stack](#stack)
- [Environment variables](#environment-variables)
- [Playwright configuration](#playwright-configuration)
- [Scripts](#scripts)
- [TypeScript](#typescript)
- [Lint](#lint)
- [Code formatting](#code-formatting)

## Stack

| Area | Choice | Notes |
| --- | --- | --- |
| Runtime | Node.js 26 LTS, pinned in `.nvmrc` and `engines` | Same version as the frontend (DEC-18) |
| Language | TypeScript, strict | |
| Test runner | `@playwright/test` 1.x | Exact version fixed by the lockfile |
| Browser | Chromium (`Desktop Chrome`) | Add more browsers only with a reason |
| Package manager | npm, `package-lock.json` committed | `npm ci` in CI |
| Environment file | `dotenv` | Loads `playwright/.env` |
| Response schemas | `zod` (optional) | Only where a contract check needs more than a few `expect`s |
| Lint | ESLint 9 flat config, `typescript-eslint` (type-aware), `eslint-plugin-playwright` | Catches missing `await` and brittle tests |
| Format | Prettier + `.editorconfig` + root `.gitattributes` | Same style as the frontend |
| Type check | `tsc --noEmit` | Playwright itself does not type check |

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

`playwright.config.ts` defines five projects:

| Project | Folder | Needs | Depends on |
| --- | --- | --- | --- |
| `setup` | `tests/setup/` | Auth0 test user | none |
| `api-public` | `tests/api/public/` | backend | none |
| `api-auth` | `tests/api/secured/` | backend, and frontend for the login | `setup` |
| `e2e-public` | `tests/e2e/public/` | frontend, backend | none |
| `e2e-auth` | `tests/e2e/secured/` | frontend, backend, Auth0 test user | `setup` |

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

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'results/junit.xml' }],
  ],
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
  { files: ['tests/**/*.ts'], ...playwright.configs['flat/recommended'] },
  prettier,
);
```

A lint warning fails the check (`--max-warnings=0`). Do not disable a rule without a comment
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
