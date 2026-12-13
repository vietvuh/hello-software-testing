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
│   ├── security-headers.conf    X-Content-Type-Options, X-Frame-Options, Referrer-Policy; included by nginx.conf
│   └── docker-entrypoint.sh     NOT CREATED: the image has no entrypoint script (a missing config mount returns 404)
├── eslint.config.js  index.html  package.json  pnpm-lock.yaml
├── tsconfig.json  tsconfig.app.json  tsconfig.node.json
├── vite.config.ts               React plugin, alias @ → src, dev server port 5173
├── vitest.config.ts             jsdom, setup file, coverage thresholds
├── public/
│   ├── config.json.tmp          committed template, placeholders only
│   ├── config.json              git-ignored local copy of the template, served at /config.json; replaced at runtime (Compose / ConfigMap)
│   └── favicon.svg
└── src/
    ├── main.tsx                 calls start() from app/bootstrap.tsx
    ├── app/
    │   ├── App.tsx              App({ config }) renders Providers
    │   ├── bootstrap.tsx        start(rootEl): loadConfig(), render <App config/> or ConfigErrorScreen
    │   ├── providers.tsx        Providers: Config, Theme, Auth, QueryClient, RouterProvider
    │   └── router.tsx           routes (lazy pages) and createAppRouter() (hash router)
    ├── config/                  schema.ts (Zod), ConfigError.ts, loadConfig.ts, ConfigContext.tsx, ConfigErrorScreen.tsx, tests
    ├── auth/                    AuthProvider, silent login, failed-login redirect, RequireAuth guard and return after login
    ├── theme/                   tokens.ts (seed color, M3 roles, type scale, radii), theme.ts (createTheme), components.ts (overrides), fonts.ts (bundled Roboto), AppThemeProvider.tsx
    ├── api/                     ApiError.ts, client.ts (fetch + backendUrl + bearer), useApiClient.ts, queryClient.ts
    ├── layouts/AppLayout/       AppLayout.tsx (top bar + <main> + <Outlet/>), TopBar.tsx, ColorSchemeToggle.tsx
    ├── components/              ErrorBoundary/, LoadingState/ (shared UI)
    ├── features/                one folder per feature: welcome, greeting, profile …
    │   └── <feature>/           components/, hooks/, api.ts, types.ts, index.ts
    ├── pages/                   LandingPage, LoginPage, ProfilePage, NotFoundPage
    ├── hooks/  utils/  types/  assets/
    └── test/                    setup.ts, utils.tsx (renderWithProviders), authStub.tsx, matchMedia.ts, mocks/ (MSW)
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

1. `main.tsx` calls `start()` (`app/bootstrap.tsx`), which calls `loadConfig()`: `fetch('/config.json', { cache: 'no-store' })`, validate
   with Zod. On failure render `ConfigErrorScreen` ("Configuration error", `role="alert"`, plain HTML, no config, theme, router or query client).
2. On success render `<App config={config} />` in `StrictMode`. `App` renders `Providers`
   (`app/providers.tsx`), outermost first:

   ```text
   ConfigProvider
   └── AppThemeProvider            ThemeProvider + CssBaseline
       └── AuthProvider            Auth0Provider, from config.idp.auth0
           └── QueryClientProvider one client per app lifetime (useState initializer)
               └── RouterProvider  from react-router/dom; hash router from createAppRouter()
                   └── AppLayout   LoginFailureRedirect + useSilentLoginFallback + useReturnAfterLogin + TopBar + <main> ErrorBoundary > Suspense > <Outlet/>
   ```

3. The Auth0 SDK handles a login callback, or runs the silent login when its hint cookie exists
   (see "Login and logout"). Pages wait for `isLoading` to finish before deciding visitor vs
   signed in.

## Routes

`app/router.tsx` exports `routes` and `createAppRouter()` (`createHashRouter` from
`react-router`). Pages are lazy-loaded and rendered inside `AppLayout`; `RouterProvider` is
imported from `react-router/dom`.

| Hash URL     | Route      | Page         | Heading     |
| ------------ | ---------- | ------------ | ----------- |
| `/`          | `/`        | LandingPage  | welcome message for visitors, greeting when signed in (see below) |
| `/#/login`   | `/login`   | LoginPage    | `Login`     |
| `/#/profile` | `/profile` | ProfilePage  | `Profile`   |
| any other    | `*`        | NotFoundPage | `Not found` |

The landing page shows the message of `GET /backend/v0/hello` (FT-4). The login page starts the
Auth0 login; Not found is a heading only. Profile shows the user's card (FT-11, see "Profile
card") and is a child of the
`RequireAuth` route (see "Profile guard"). `AppLayout` renders the top bar (title, color scheme toggle,
**Login** link to `/#/login`, or **Logout**
when signed in) above a `main` landmark. The page sits in an `ErrorBoundary`
keyed by the pathname, so the top bar stays visible on a render error and the next
navigation recovers. A `Suspense` fallback shows `LoadingState` (`role="status"`, name
"Loading content") while a lazy page loads. Tests build `createMemoryRouter(routes, …)` from
the same `routes`.

## Login and logout

`auth/AuthProvider.tsx` configures `Auth0Provider` with `cacheLocation="memory"`,
`useRefreshTokens`, `useRefreshTokensFallback` and a 10 s limit (DEC-34), so the flow is Authorization Code with PKCE and no token is stored. The
SDK keeps the `state`, nonce and code verifier in `sessionStorage` during the redirect, and
sets a hint cookie `auth0.<clientId>.is.authenticated` with no token in it.

| Situation | Shown |
| --- | --- |
| SDK loading, or leaving for the full-page check | No Login or Logout button; landing and login show `LoadingState` |
| Visitor | **Login** link in the top bar; **Login** button on `/#/login` |
| Signed in | **Profile** and **Logout** in the top bar (DEC-32); `/` greets the user; `/#/login` goes to `/` |
| Login failed | `/#/login` with "Login did not complete. Please try again." (DEC-33) |

- Success: the SDK removes `code` and `state` from the address and the app is on `/`.
- Failure (cancel, Auth0 error, wrong `state`, refused code): the SDK leaves the parameters
  and sets `error`; `LoginFailureRedirect` removes them and goes to `/login`.
- Logout calls `logout()` with `returnTo` the configured `redirectUri`; the SDK uses
  Auth0's `/v2/logout`.
- The SDK needs a secure origin (`https`, or `localhost`). On plain `http` on another host
  it throws at start-up and the app does not render.

### Silent login

A reload or a new tab starts with no token. When the hint cookie exists, the SDK asks Auth0 for
new ones with `prompt=none` in a hidden iframe (`useRefreshTokensFallback`), which works while
the Auth0 session lasts. A visitor without the cookie causes no request.

| Answer to the hidden check | Hint cookie | Then |
| --- | --- | --- |
| code | kept | Signed in |
| `login_required` | removed by the SDK | `useSilentLoginFallback` does one full-page `prompt=none` |
| `consent_required`, `interaction_required`, none in 10 s | kept | Visitor view |

The full-page check covers browsers that block the Auth0 cookie in an iframe. It runs on `/`,
`/#/login` and `/#/profile` (DEC-38) only, and carries `appState {silent, from}`: if Auth0 refuses it,
`LoginFailureRedirect` returns to that page with no message. It cannot loop, because the hint
cookie is gone on the next load.

## Profile guard

`auth/RequireAuth.tsx` (FT-10) wraps the routes for signed-in users:

| State | `/#/profile` |
| --- | --- |
| SDK loading, or leaving for the full-page check | `LoadingState`, no redirect |
| Visitor | Redirect to `/#/login`, replacing the history entry, with router state `{from: '/profile'}` |
| Signed in | The page |

A login started from that redirect comes back to the profile page (DEC-37):

1. `LoginPage` passes `appState: {from}` to `loginWithRedirect`.
2. After the callback, `AuthProvider`'s `onRedirectCallback` removes `code` and `state` and keeps
   the path in `ReturnPathContext`. It does not use `appState.returnTo`: the SDK writes that with
   `replaceState`, which a hash router does not notice.
3. `useReturnAfterLogin` (in `AppLayout`) navigates there, showing `LoadingState` meanwhile, so
   the landing page does not fetch the greeting on the way.

`returnPathFrom()` accepts only `/profile`. When Auth0 refuses the login (cancel, error),
`LoginFailureRedirect` keeps the path for the next attempt. A refused code exchange or a wrong
`state` carries no `appState`, so the next login ends on `/`.

## Profile card

`features/profile` shows who is signed in, from the ID token (FT-11, DEC-39). No backend call.

| Item | Source | Missing or blank (DEC-40) |
| --- | --- | --- |
| Picture, named "Profile picture" | `picture`, `https` only | initials, or a person icon without a name; also when it does not load |
| Heading (`h2`) | `name` | `Not provided` |
| Email, with `Verified` / `Not verified` | `email`, `email_verified` | `Not provided`; no badge |
| Nickname, User ID | `nickname`, `sub` | `Not provided` |
| Session expires | `exp` of `getIdTokenClaims()` | `Not provided` |

`toProfile()` turns `useAuth0().user` into these values; anything that is not a non-blank string
counts as missing. `useSessionExpiry()` returns only the date: the claims object also holds the
raw token. Each value is a `role="group"` named by its `dt`, because browsers give a `dd` no
accessible name.

## Welcome message

`features/welcome` holds the query and the component. `LandingPage` renders it for visitors,
and `features/greeting` for signed-in users.

| State | Shown |
| --- | --- |
| Pending, retries included | `LoadingState` |
| Success | The `message` as the `h1`, as plain text |
| Error | A Material UI `Alert`: "The welcome message is not available right now. Please try again later." |

- `useWelcomeMessage` sends no token. A `200` body without a non-blank string `message` is
  rejected with `ERR_INVALID_RESPONSE`.
- The default retry rules apply, so a network error, a `5xx` or an unusable body shows the
  alert after about 3 seconds.
- The alert never shows the status, the error code or the response text.
- A request that never answers keeps the indicator: the client has no timeout.

## Signed-in greeting

`features/greeting` gets an access token with `getAccessTokenSilently()` and calls
`GET /backend/v0/greeting`. The query key holds the user's `sub`, never the token.

| State | Shown |
| --- | --- |
| Pending, retries included | `LoadingState` |
| Success | The `message` as the `h1`, as plain text |
| `401`, or the SDK answers `login_required` or `missing_refresh_token` | Sign out in the app, then the visitor view (DEC-35) |
| Anything else | `Alert`: "Your greeting is not available right now. Please try again later." (DEC-36) |

The sign-out is `logout({ openUrl: false })`: it clears the tokens and the hint cookie without
leaving the app, and the cached greeting is removed. The Auth0 session stays (OQ-27).

## Data and auth flow

- `api/client.ts`: `createApiClient(backendUrl).get<T>(path, { token, signal })` joins
  `backendUrl` and the path with one slash, sends `Accept: application/json` and, only when a
  token is passed, `Authorization: Bearer <token>`. The token is not stored. `useApiClient()`
  returns a client for `useConfig().backendUrl`. From FT-8 on, callers get the token with
  `getAccessTokenSilently()` and pass it in.
- Errors: every failure is an `ApiError` (`status`, `code`, `message`). A backend error body
  `{ "error-code", "error-message" }` gives its own code and message. Other non-2xx bodies give
  `ERR_UNEXPECTED_RESPONSE`, a 2xx body that is not JSON gives `ERR_INVALID_RESPONSE`, and a
  network or CORS failure gives `ERR_NETWORK` with no status. An aborted request rethrows the
  `AbortError` unchanged.
- A 401 is an ordinary `ApiError`. The client does not sign the user out: the greeting
  feature does (see "Signed-in greeting").
- Query defaults (`api/queryClient.ts`, `createQueryClient()`): `staleTime` 60 s,
  `refetchOnWindowFocus: false`, and `retry: shouldRetry`: no retry for a 4xx `ApiError`;
  network errors and 5xx retry at most 2 times.
- Landing: visitor → `useQuery(['hello'])` (FT-4); signed in → `useQuery(['greeting', sub])`
  (FT-12). Both read the body with `api/readMessage.ts`.
- Profile: `RequireAuth` guard (see "Profile guard"), then the card (see "Profile card").

## Material 3 theme

`src/theme/tokens.ts` names the seed color (`#6750A4`) and holds M3 color roles (light and
dark) generated from it with the Material Theme Builder, the type scale and the corner radii;
`theme.ts` maps them with
`createTheme({ colorSchemes: { light, dark }, cssVariables: true, typography, shape })`;
`components.ts` adds M3-style overrides (rounded buttons, filled/tonal/outlined variants,
elevated cards, flat top app bar). `fonts.ts` imports the Roboto 300, 400, 500 and 700 files
from `@fontsource/roboto`, so no font is requested from a third-party host.

`AppThemeProvider` applies the theme with `defaultMode="system"`, so the app opens in the
system light or dark scheme. The top bar's `ColorSchemeToggle` switches the scheme (its
accessible name is "Switch to dark theme" or "Switch to light theme"). The choice is kept in
memory only (`storageManager={null}`): nothing goes to `localStorage`, `sessionStorage` or a
cookie, so a reload returns to the system preference. A contrast test checks that text on
the primary, surface and error roles is at least 4.5:1 in both schemes.

## Container image

Built by `frontend/Dockerfile` (TK-19): a `node:26-alpine` stage runs `pnpm build` and
deletes `config.json` and `config.json.tmp` from `dist/`; the `nginxinc/nginx-unprivileged:stable-alpine`
stage copies `dist/` to `/usr/share/nginx/html`, `docker/nginx.conf` to
`/etc/nginx/conf.d/default.conf` and `docker/security-headers.conf` to
`/etc/nginx/snippets/security-headers.conf`, and runs as user 101 on port 5173.
`.dockerignore` keeps `public/config.json` out of the build context.

The image contains no `config.json`. The file is mounted at
`/usr/share/nginx/html/config.json` when the container starts. There is no entrypoint script.

### Routing

| Location           | Behaviour                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| `= /config.json`   | Method other than GET, HEAD, OPTIONS: `405`. Path is a directory: `404`. Otherwise nginx serves the file; if it is missing, `404`. `Cache-Control: no-store`. |
| `/assets/`         | `try_files $uri =404`. `Cache-Control: public, max-age=31536000, immutable` (no `always`, so a `404` is not marked immutable). |
| `= /index.html`    | `no-store` and the Content-Security-Policy.                                                                 |
| `/`                | `try_files $uri /index.html`: a real file (such as `favicon.svg`) or the SPA fallback.                      |

As built, `location = /config.json` does not use `try_files`. It has
`if (-d $request_filename) { return 404; }`, which covers a directory at the mount point
(Docker creates one when a bind mount's host path is missing). For a missing file nginx's
static handler opens the path itself, so it logs
`open() "/usr/share/nginx/html/config.json" failed (2: No such file or directory)` at `error`
level, then answers `404`. The first `if` (`$request_method !~ ^(GET|HEAD|OPTIONS)$`) only
returns `405`. Each location that sets `Cache-Control` includes the security headers snippet
again, because `add_header` in a location replaces inherited `add_header` directives.
The server also sets `server_tokens off` and gzip for CSS, JavaScript, JSON and SVG above 256 bytes.

### Response contract

| Request                                              | Status                    | Cache-Control                         | Other headers          |
| ---------------------------------------------------- | ------------------------- | ------------------------------------- | ---------------------- |
| `GET /`                                              | 200                       | `no-store`                            | security headers, CSP  |
| `GET /some/path` (no such file)                      | 200, body of `index.html` | `no-store`                            | security headers, CSP  |
| `GET /assets/<hashed file>`                          | 200                       | `public, max-age=31536000, immutable` | security headers       |
| `GET /assets/missing.js`                             | 404                       | none                                  | security headers       |
| `GET /config.json` with mount                        | 200, `application/json`   | `no-store`                            | security headers       |
| `GET /config.json` without mount, or a directory     | 404                       | `no-store`                            | security headers       |
| `POST /config.json`                                  | 405                       | `no-store`                            | security headers       |
| Compressible type above 256 bytes, `Accept-Encoding: gzip` | as above            | as above                              | `Content-Encoding: gzip` |

Security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin`, all with `always`. CSP (on `index.html`
responses): `script-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`.
It has no `connect-src` (the Auth0 domain and backend URL are runtime values), no `style-src`
(MUI injects inline styles) and no `img-src` (the profile picture comes from an external
host). `worker-src blob:` is needed by the Auth0 SDK's token worker.

## Testing approach

- Component tests with `renderWithProviders()` and MSW handlers for `/config.json`,
  `/backend/v0/hello` and `/backend/v0/greeting`; Auth0 state stubbed at the provider.
- `renderWithProviders(ui, { config, route, fullApp, auth })` wraps `ConfigProvider` →
  `AppThemeProvider` → `AuthStubProvider` (fills the SDK's context; signed out by default, option `auth`,
  no network) → `QueryClientProvider` (fresh client per call, retries off) → a memory router
  starting at `route` (default `/`). With `fullApp: true` it renders the real `routes` and
  ignores `ui`.
- `src/test/matchMedia.ts` stubs `window.matchMedia` for jsdom; `setSystemColorScheme('dark')`
  switches the system scheme in a test. `setup.ts` also resets `window.location.hash`.
- Test behaviour through roles and text, not implementation details.
- Full flows (real backend, real Auth0 test user) are Playwright E2E in `playwright/`.

Full config file contents (Prettier, EditorConfig, ESLint plugins, nginx and Dockerfile
outline) are in the original input:
[docs/references/frontend-techstack-and-layout.md](../../docs/references/frontend-techstack-and-layout.md).
