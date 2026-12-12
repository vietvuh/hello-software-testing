# Frontend: design and layout

## Project layout

```text
frontend/
├── README.md                    introduction, links, local build and run guide
├── design/                      product.md, tech.md, design.md (this folder)
├── .husky/pre-commit            runs lint-staged
├── .editorconfig  .nvmrc  .prettierrc.json  .prettierignore  .dockerignore
├── .npmrc                       engine-strict, save-exact (npm and older pnpm; pnpm 12 ignores them)
├── pnpm-workspace.yaml          engineStrict: true, saveExact: true (the settings pnpm 12 reads)
├── Dockerfile                   node build → nginx-unprivileged runtime on :5173
├── docker/
│   ├── nginx.conf               listen 5173, SPA fallback, gzip, cache headers, no-store for config.json
│   └── docker-entrypoint.sh     optional: render config.json from env vars
├── eslint.config.js  index.html  package.json  pnpm-lock.yaml
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json
├── vite.config.ts               React plugin, alias @ → src, dev server port 5173
├── vitest.config.ts             jsdom, setup file, coverage thresholds
├── public/
│   ├── config.json              local defaults, served at /config.json; replaced at runtime (Compose / ConfigMap)
│   └── favicon.svg
└── src/
    ├── main.tsx                 loadConfig() then render <App />
    ├── app/
    │   ├── App.tsx
    │   ├── providers.tsx        Theme, Config, Auth0, QueryClient, Router providers
    │   └── router.tsx           hash routes: /, /login, /profile (lazy pages)
    ├── config/                  schema.ts (Zod), loadConfig.ts, ConfigContext.tsx, tests
    ├── auth/                    Auth0Provider setup, useAuth helpers, RequireAuth guard (FT-8, FT-10, FT-13)
    ├── theme/                   tokens.ts (M3 roles), theme.ts (createTheme), components.ts (overrides)
    ├── api/                     client.ts (fetch + backendUrl + bearer), queryClient.ts
    ├── layouts/AppLayout/       top app bar (Login | Profile + Logout) + <Outlet/>
    ├── components/              shared UI, e.g. ErrorBoundary, LoadingState
    ├── features/                one folder per feature: welcome, greeting, profile …
    │   └── <feature>/           components/, hooks/, api.ts, types.ts, index.ts
    ├── pages/                   LandingPage, LoginPage, ProfilePage, NotFoundPage
    ├── hooks/  utils/  types/  assets/
    └── test/                    setup.ts, utils.tsx (renderWithProviders), mocks/ (MSW)
```

Repo-level files used by the frontend: `.gitattributes` (LF) at the root,
`.github/workflows/frontend-pr.yml` and `frontend-build.yml`, `.github/dependabot.yml`.

## Conventions

- Path alias `@/` → `src/`.
- `features/*` use `components/`, `hooks/`, `utils/`, `api/`; never another feature's
  internals (only its `index.ts`).
- PascalCase components, hooks start with `use`, tests next to code as `*.test.ts(x)`.
- Accessible names on every interactive element; Playwright uses role locators.

## Start-up sequence

1. `main.tsx` calls `loadConfig()`: `fetch('/config.json', { cache: 'no-store' })`, validate
   with Zod. On failure render an error screen.
2. Render providers: `ConfigProvider` → `ThemeProvider` + `CssBaseline` → `Auth0Provider`
   (from `config.idp.auth0`, memory cache, refresh tokens) → `QueryClientProvider` →
   hash router.
3. Auth0 SDK handles a login callback, or tries silent login when its hint cookie exists
   (FT-13). Pages wait for `isLoading` to finish before deciding visitor vs signed in.

## Data and auth flow

- `api/client.ts` builds URLs from `config.backendUrl`; for private calls it gets the token
  with `getAccessTokenSilently()` and sets `Authorization: Bearer`. A 401 signs the user out.
- Landing: visitor → `useQuery(['hello'])`; signed in → `useQuery(['greeting'])`.
- Profile: `RequireAuth` guard → redirect to `/#/login` when signed out (FT-10); claims from
  `useAuth0().user` (FT-11).

## Material 3 theme

`src/theme/tokens.ts` holds M3 color roles (light and dark) generated from a seed color with
the Material Theme Builder; `theme.ts` maps them with
`createTheme({ colorSchemes: { light, dark }, cssVariables: true, typography, shape })`;
`components.ts` adds M3-style overrides (rounded buttons, filled/tonal/outlined variants,
elevated cards). Light/dark follows the system with a toggle.

## Testing approach

- Component tests with `renderWithProviders()` and MSW handlers for `/config.json`,
  `/backend/v0/hello` and `/backend/v0/greeting`; Auth0 state stubbed at the provider.
- Test behaviour through roles and text, not implementation details.
- Full flows (real backend, real Auth0 test user) are Playwright E2E in `playwright/`.

Full config file contents (Prettier, EditorConfig, ESLint plugins, nginx and Dockerfile
outline) are in the original input:
[docs/references/frontend-techstack-and-layout.md](../../docs/references/frontend-techstack-and-layout.md).
