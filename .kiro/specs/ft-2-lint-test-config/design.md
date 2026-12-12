# Design Document

## Overview

Three tasks in dependency order: TK-13 (format, lint, hooks), TK-14 (Vitest, MSW, test
helpers), TK-15 (runtime `config.json`). TK-15 depends on TK-14 because its acceptance
criteria are unit tests with MSW. All versions come from the Pinned versions table in
`frontend/design/tech.md` (already filled in by TK-11); this spec installs them with
`pnpm add --save-exact` and `pnpm check:pins` must keep passing. Reference:
`docs/references/frontend-techstack-and-layout.md` §2.2 to §2.4, §4.

## Architecture

```text
frontend/
├── .editorconfig  .prettierrc.json  .prettierignore  eslint.config.js
├── .husky/pre-commit              # runs lint-staged
├── vitest.config.ts               # mergeConfig(vite.config, test options)
├── public/
│   ├── config.json                # git-ignored, local values
│   └── config.json.tmp            # committed template, placeholders only
└── src/
    ├── main.tsx                   # loadConfig() -> render App or ConfigErrorScreen
    ├── config/  schema.ts  loadConfig.ts  ConfigContext.tsx  ConfigErrorScreen.tsx  *.test.ts(x)
    └── test/    setup.ts  utils.tsx  mocks/{handlers,server}.ts
.gitattributes (repo root)
```

## Components and Interfaces

### TK-13 Format, lint, hooks

- **Prettier**: `.prettierrc.json` `{ "endOfLine": "lf", "tabWidth": 2, "useTabs": false,
  "singleQuote": true, "trailingComma": "all", "printWidth": 100 }`. `.prettierignore`:
  `dist`, `coverage`, `node_modules`, `pnpm-lock.yaml`, `public/config.json`.
  `.editorconfig`: LF, 2 spaces, final newline, trim trailing whitespace.
  Scripts: `format` = `prettier --write .`, `format:check` = `prettier --check .`.
- **Root `.gitattributes`**: `* text=auto eol=lf` plus `-text` for png, jpg, ico, woff2.
  If it exists (backend), append only missing lines.
- **ESLint** (`eslint.config.js`, flat): ignores `dist` and `coverage`.
  `scripts/*.mjs` is linted with the basic `@eslint/js` config and no type info.
  Source files use `tseslint.configs.strictTypeChecked` and `stylisticTypeChecked` with
  `parserOptions.projectService: true`, react-hooks, react-refresh (`vite` preset),
  jsx-a11y `recommended`, import plugin (`import/order`, `no-duplicates`), and
  `eslint-config-prettier` last. `vite.config.ts`, `vitest.config.ts` use the node
  tsconfig. Scripts: `lint` = `eslint .`, `lint:fix` = `eslint . --fix`. CI and the
  acceptance check pass `--max-warnings=0`. `@eslint/js` is added at the ESLint 9 version
  and `globals` if needed; both must appear in the Pinned versions table.
- **Husky + lint-staged**: `"prepare": "node scripts/prepare.mjs"`. The script (ESM) runs
  `husky frontend/.husky` from the repo root (which sets `core.hooksPath`) when `../.git`
  exists, and otherwise exits 0, so installs in CI and Docker do not fail.
  `.husky/pre-commit`: `cd frontend && pnpm exec lint-staged`.
  `lint-staged` config in `package.json`:
  `"*.{ts,tsx,js,mjs}": ["eslint --fix --max-warnings=0", "prettier --write"]`,
  `"*.{json,md,css,html,yml}": "prettier --write"`.
- Existing stubs for `lint`, `lint:fix`, `format`, `format:check` are replaced. The Pinned
  versions table already holds the TK-13 packages; add `@eslint/js` and `globals` rows.
- Existing code (`src/`, `scripts/check-pins.mjs`, `vite.config.ts`) is formatted and
  fixed so `pnpm format:check` and `pnpm lint --max-warnings=0` pass.

### TK-14 Test setup

- Packages (exact): `vitest`, `@vitest/coverage-v8`, `@testing-library/react`,
  `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, `msw`.
- `vitest.config.ts`: `mergeConfig(viteConfig, defineConfig({ test: { environment: 'jsdom',
  globals: true, setupFiles: ['./src/test/setup.ts'], css: false, coverage: { provider:
  'v8', reporter: ['text','lcov','json-summary'], include: ['src/**/*.{ts,tsx}'],
  exclude: ['src/main.tsx','src/test/**','**/*.test.*','**/*.d.ts'], thresholds: {
  lines: 80, statements: 80, functions: 80, branches: 70 } } } }))`. `tsconfig.node.json`
  includes `vitest.config.ts`; `tsconfig.app.json` gets `types: ["vite/client",
  "vitest/globals", "@testing-library/jest-dom"]`.
- Scripts: `test` = `vitest`, `test:ci` = `vitest run --coverage`.
- `src/test/setup.ts`: `import '@testing-library/jest-dom/vitest'`; `beforeAll(server.listen({
  onUnhandledFrame: 'error' }))`, `afterEach(cleanup + server.resetHandlers())`,
  `afterAll(server.close())`.
- `src/test/mocks/handlers.ts`: `http.get('/config.json')` returns a valid config
  fixture exported as `validConfig`; `/backend/v0/hello` returns
  `{message:'Welcome to hello-software-testing'}`; `/backend/v0/greeting` returns
  `{message:'Hello Test User'}`. Relative URLs need a base in jsdom: handlers use
  `new URL(path, location.origin)` through a small `url()` helper, or `*/config.json`
  wildcards. Decision: use wildcard-prefixed paths (`'*/config.json'`).
- `src/test/utils.tsx`: `renderWithProviders(ui, { config = validConfig, route = '/' })`
  wraps `ConfigProvider` (once TK-15 exists) and `MemoryRouter`-equivalent when React
  Router is installed (TK-17), QueryClient (TK-18), Theme (TK-16). Until those tasks
  land, it wraps only what exists, with a comment listing the providers each later task
  adds. Auth0 is stubbed by a `vi.mock('@auth0/auth0-react')` helper added by TK-17.
  Because TK-14 comes before TK-15, TK-14 creates the file with no providers and TK-15
  adds `ConfigProvider`.
- A real test `src/test/mocks/server.test.ts` fetches `/backend/v0/hello` and
  `/config.json` and asserts the mocked bodies, and asserts that an unhandled URL
  rejects (the request fails). This is the "Network is mocked" scenario and keeps the
  coverage gate meaningful. `src/app/App.test.tsx` renders `App` and checks the heading.
- Coverage gate subtlety: with only trivial source, thresholds pass if the covered files
  are tested. `src/main.tsx` is excluded as bootstrap code (listed above).

### TK-15 Runtime configuration

- `schema.ts` (Zod 4):
  ```ts
  export const configSchema = z.object({
    backendUrl: z.url(),
    idp: z.object({ auth0: z.object({
      domain: z.string().min(1), clientId: z.string().min(1), audience: z.string().min(1),
      redirectUri: z.url(), scope: z.string().min(1) }) }),
  });
  export type AppConfig = z.infer<typeof configSchema>;
  ```
  `backendUrl` has trailing slashes trimmed by a `transform`.
- `loadConfig.ts`: `loadConfig(fetchImpl = fetch): Promise<AppConfig>`. Calls
  `fetch('/config.json', { cache: 'no-store' })`. Throws `ConfigError` (a class with a
  `message` fit for display) for: network failure, non-2xx (message names the status and
  hints "copy public/config.json.tmp to public/config.json" on 404), JSON parse failure,
  and schema failure (message lists the failing paths, e.g. `idp.auth0.clientId: Required`).
  Exactly one fetch per call.
- `ConfigContext.tsx`: `ConfigProvider({ config, children })` and `useConfig()` which
  throws `Error('useConfig must be used inside ConfigProvider')` outside a provider.
  Context object and hook in one file; react-refresh lint rule is satisfied by splitting
  `ConfigProvider` (component) and `useConfig` into `ConfigContext.tsx` and `useConfig.ts`
  if the rule complains.
- `ConfigErrorScreen.tsx`: MUI is not installed yet (TK-16), so this screen is plain
  semantic HTML with inline-free minimal styling: `<main role="alert">`,
  `<h1>Configuration error</h1>`, the message, and a short hint. It must not depend on
  config, theme or router.
- `main.tsx`: 
  ```ts
  const root = createRoot(document.getElementById('root')!);
  try { const config = await loadConfig(); root.render(<StrictMode><ConfigProvider config={config}><App/></ConfigProvider></StrictMode>); }
  catch (e) { root.render(<ConfigErrorScreen message={errorMessage(e)} />); }
  ```
  Top-level await works with the Vite target (`es2022`+); if the build target complains,
  wrap in an async `start()`.
- `config.json` handling: `.gitignore` has `public/config.json`; the template is
  `public/config.json.tmp` (Vite serves it as a static file in dev, which is harmless; it
  is not a valid runtime config name). The Dockerfile (TK-19) mounts the real file at
  `/config.json`; the `dist/` build copies `public/` verbatim, so a developer's local
  `config.json` would be copied into a local build. TK-19 must exclude it with
  `.dockerignore` (note for TK-19, not done here). Since the file can no longer be
  assumed to exist, a missing file yields the 404 screen with the hint.
- Docs: README gets a "Create your config" step (`cp public/config.json.tmp
  public/config.json`); `frontend/design/design.md` Runtime configuration section names
  the template.

## Data models

`AppConfig` as above; `ConfigError extends Error` with `name = 'ConfigError'`.

## Error handling

| Failure | Screen message (after "Configuration error") |
| --- | --- |
| 404 | `/config.json was not found (404). Copy public/config.json.tmp to public/config.json.` |
| other non-2xx | `/config.json could not be loaded (HTTP <status>).` |
| network error | `/config.json could not be loaded: <reason>.` |
| invalid JSON | `/config.json is not valid JSON.` |
| schema | `/config.json is invalid: <path>: <reason>; ...` |

## Testing strategy

All unit tests use Vitest and MSW (Requirement 8.1).

| Test file | Cases |
| --- | --- |
| `config/schema.test.ts` | valid, missing backendUrl, backendUrl not a URL, missing idp.auth0.clientId, trailing slash trimmed, template file parses with placeholders |
| `config/loadConfig.test.ts` | valid (one request, `cache: 'no-store'`), 404, invalid JSON, each schema row, network error |
| `config/ConfigContext.test.tsx` | `useConfig()` returns config; throws outside provider |
| `config/ConfigErrorScreen.test.tsx` | heading and message, `role="alert"` |
| `main` bootstrap | extracted into `src/app/bootstrap.tsx` `start(rootEl)` so it is testable: valid renders App; each bad config renders the error screen and not a blank page. `main.tsx` stays a two-line call (excluded from coverage) |
| `test/mocks/server.test.ts` | MSW answers; unhandled request fails |

Lint and format checks are verified by commands, including negative checks (temporary CRLF
file, unnamed `<button>`, staged fixable file committed in a throwaway repo copy) that are
reverted afterwards. The "Replaced at runtime" scenario is checked manually in TK-19.

## Correctness properties

Property 1: for any object failing the schema in one of the listed ways, `loadConfig`
rejects with a `ConfigError` and never resolves. Property 2: for any valid config, the
value returned by `useConfig()` deeply equals the parsed input (apart from the trimmed
trailing slash). These may be written as example tables, since the input space is small.

## Risks

- ESLint `strictTypeChecked` and `projectService` on Node 26 with TypeScript 6.0.3 need
  the peer ranges in the Pinned versions table; verify with `pnpm lint`.
- `eslint-plugin-import` with flat config and TS paths needs `import/resolver` settings
  for the `@/` alias (use `eslint-import-resolver-typescript`, add to the pinned table) or
  drop `import/no-unresolved` since TypeScript already checks it. Decision: drop
  `import/no-unresolved` and keep `import/order` and `import/no-duplicates`.
- Husky run from `frontend/` while `.git` is at the repo root: verified by a real commit
  in a scratch branch or a copy of the repo, not by reading config.
