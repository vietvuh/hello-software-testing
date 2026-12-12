# Design Document

## Overview

Three tasks: TK-16 (Material 3 theme), TK-17 (app shell, providers, hash routes) and TK-18
(API client and query client). TK-17 mounts the theme provider from TK-16 and the
Query_Client from TK-18, so the plan builds them in the order TK-16, TK-18, TK-17. Each task
is marked `Done` separately at the end. All versions come from the Pinned versions table in
`frontend/design/tech.md`; packages are installed with `pnpm add --save-exact` and
`pnpm check:pins` must keep passing. Reference:
`docs/references/frontend-techstack-and-layout.md`.

Decisions taken in this design (all confirmed in the requirements assumptions):

- The color scheme choice is kept in memory only. `ThemeProvider` gets `storageManager={null}`.
- `Auth0Provider` and `@auth0/auth0-react` are not added. `src/auth/README.md` marks the place.
- The Api_Client does not sign out on 401. FT-12 adds that.
- Query defaults: `staleTime` 60 s, at most 2 retries for network and 5xx errors, no retry on
  4xx, no refetch on window focus.

The existing code stays as it is, except for three edits: `App` takes the loaded config and
renders the Providers, `start()` renders `<App config={config} />`, and `renderWithProviders`
gets the new providers.

## Architecture

```text
frontend/src/
├── main.tsx                      unchanged: calls start()
├── app/
│   ├── App.tsx                   App({ config }) -> <Providers config={config} />
│   ├── bootstrap.tsx             start(): loadConfig(), render <App config/> or ConfigErrorScreen
│   ├── providers.tsx             Providers: Config > Theme > QueryClient > Router
│   └── router.tsx                routes, createAppRouter() (hash router)
├── theme/
│   ├── tokens.ts                 seed color, M3 color roles (light, dark), type scale, radii
│   ├── theme.ts                  createTheme(colorSchemes, cssVariables, typography, shape)
│   ├── components.ts             M3 component overrides (Button, Card, AppBar)
│   ├── fonts.ts                  imports the bundled Roboto font files
│   ├── AppThemeProvider.tsx      ThemeProvider (storageManager null) + CssBaseline
│   └── contrast.test.ts          contrast ratios of the token pairs
├── api/
│   ├── ApiError.ts               ApiError class
│   ├── client.ts                 createApiClient(backendUrl) -> { get }
│   ├── useApiClient.ts           hook: client for the configured backendUrl
│   ├── queryClient.ts            createQueryClient(), shouldRetry()
│   └── *.test.ts
├── auth/README.md                placeholder: FT-8 adds Auth0Provider here
├── layouts/AppLayout/            AppLayout.tsx, TopBar.tsx, ColorSchemeToggle.tsx, index.ts, tests
├── components/
│   ├── ErrorBoundary/            ErrorBoundary.tsx, index.ts, test
│   └── LoadingState/             LoadingState.tsx, index.ts, test
├── pages/                        LandingPage, LoginPage, ProfilePage, NotFoundPage (+ tests)
└── test/
    ├── utils.tsx                 renderWithProviders (extended)
    ├── authStub.tsx              AuthStubProvider, useAuthStub (signed out by default)
    └── matchMedia.ts             setSystemColorScheme('light' | 'dark') for jsdom
```

Provider order, outermost first (Requirement 6.1). The dashed line marks where FT-8 adds
`Auth0Provider`:

```text
StrictMode (bootstrap)
└── ConfigProvider config
    └── AppThemeProvider           ThemeProvider + CssBaseline
        ├ - - - Auth0Provider      added by FT-8, uses useConfig().idp.auth0
        └── QueryClientProvider    one client for the app lifetime
            └── RouterProvider     hash router
                └── AppLayout      TopBar + <main> ErrorBoundary > Suspense > <Outlet/>
```

## Components and Interfaces

### TK-16 Theme

- **Packages** (exact, from the Pinned versions table): `@mui/material`,
  `@mui/icons-material`, `@emotion/react`, `@emotion/styled`. The Roboto font package
  `@fontsource/roboto` is also installed. It is not in the table yet, so the task looks up its
  version with `npm view @fontsource/roboto version` and adds a row (installed by TK-16)
  before installing.
- **`tokens.ts`**:
  ```ts
  export const seedColor = '#6750A4'; // Material 3 baseline purple
  export interface ColorRoles {
    primary: string; onPrimary: string; primaryContainer: string; onPrimaryContainer: string;
    secondary: string; onSecondary: string; secondaryContainer: string; onSecondaryContainer: string;
    tertiary: string; onTertiary: string;
    error: string; onError: string; errorContainer: string; onErrorContainer: string;
    surface: string; onSurface: string; surfaceVariant: string; onSurfaceVariant: string;
    outline: string; outlineVariant: string;
  }
  export const lightColors: ColorRoles = { /* values from the Material Theme Builder */ };
  export const darkColors: ColorRoles = { /* values from the Material Theme Builder */ };
  export const typeScale = { displayLarge: {...}, ..., labelSmall: {...} }; // size, weight, lineHeight, letterSpacing
  export const radii = { none: 0, extraSmall: 4, small: 8, medium: 12, large: 16, extraLarge: 28, full: 9999 };
  ```
  The color values come from the Material Theme Builder for the seed color, written out as
  hex strings so that tests can read them. Baseline anchors: light `primary #6750A4`,
  `onPrimary #FFFFFF`, `surface #FEF7FF`, `onSurface #1D1B20`, `error #B3261E`,
  `onError #FFFFFF`; dark `primary #D0BCFF`, `onPrimary #381E72`, `surface #141218`,
  `onSurface #E6E0E9`, `error #F2B8B5`, `onError #601410`.
- **`theme.ts`**: `export const theme = createTheme({ cssVariables: true, colorSchemes: {
  light: { palette: toPalette(lightColors) }, dark: { palette: toPalette(darkColors) } },
  typography: toTypography(typeScale), shape: { borderRadius: radii.medium }, components })`.
  `toPalette` is a small pure function that maps roles to MUI: `primary.main = primary`,
  `primary.contrastText = onPrimary`, `secondary`, `error`, `background.default` and
  `background.paper = surface`, `text.primary = onSurface`, `text.secondary =
  onSurfaceVariant`, `divider = outlineVariant`. Type scale mapping: `h1` to `displayLarge`
  down to `h6` to `titleLarge`, `body1` to `bodyLarge`, `body2` to `bodyMedium`, `button` to
  `labelLarge`, `caption` to `bodySmall`.
- **`components.ts`**: `MuiButton` has `styleOverrides.root { borderRadius: radii.full,
  textTransform: 'none' }`; `variants` for `contained` (filled, primary), a `tonal` variant
  (`variant: 'contained', color: 'secondary'` using `secondaryContainer` and
  `onSecondaryContainer`) and `outlined` (outline color border). `MuiCard` gets
  `borderRadius: radii.medium` and an elevated style with `surfaceVariant` tint. `MuiAppBar`
  gets `elevation 0`, `surface` background and `onSurface` text (the M3 small top app bar).
- **`fonts.ts`**: `import '@fontsource/roboto/300.css'` for 300, 400, 500 and 700. The files
  ship in the package and are bundled by Vite, so no request goes to a third-party host.
  `AppThemeProvider` imports `fonts.ts`; Vitest runs with `css: false`.
- **`AppThemeProvider.tsx`**: `<ThemeProvider theme={theme} storageManager={null}
  defaultMode="system"><CssBaseline enableColorScheme />{children}</ThemeProvider>`. With
  `storageManager={null}` MUI does not write the mode to any storage (Requirement 2.7), and
  `defaultMode="system"` follows `prefers-color-scheme` (Requirements 2.1, 2.2).
- **`ColorSchemeToggle.tsx`**: uses `useColorScheme()`. The resolved scheme is `mode ===
  'system' ? systemMode : mode`. It renders an `IconButton` (`DarkModeIcon` or
  `LightModeIcon`) with `aria-label="Switch to dark theme"` when the scheme is light and
  `"Switch to light theme"` when it is dark. A click calls `setMode(next)`. A native button
  is keyboard operable (Enter and Space). Before the mode is known (`mode` is `undefined` on
  the first render), the toggle renders `null`.

### TK-18 API client and query client

- **Package**: `@tanstack/react-query` (exact, in the table). No devtools.
- **`ApiError.ts`**:
  ```ts
  export class ApiError extends Error {
    readonly status: number | undefined; // undefined for network errors
    readonly code: string;
    constructor(init: { status?: number; code: string; message: string }) {
      super(init.message); this.name = 'ApiError'; this.status = init.status; this.code = init.code;
    }
  }
  export const API_ERROR_CODES = { unexpected: 'ERR_UNEXPECTED_RESPONSE', invalid: 'ERR_INVALID_RESPONSE', network: 'ERR_NETWORK' } as const;
  ```
- **`client.ts`**:
  ```ts
  export interface GetOptions { token?: string; signal?: AbortSignal }
  export interface ApiClient { get<T>(path: string, options?: GetOptions): Promise<T> }
  export function createApiClient(backendUrl: string, fetchImpl: typeof fetch = fetch): ApiClient;
  export function joinUrl(baseUrl: string, path: string): string; // exactly one slash
  ```
  `get` does:
  1. `url = joinUrl(backendUrl, path)`; headers `Accept: application/json` and, only when
     `token` is given and non-empty, `Authorization: Bearer <token>`. The token is used
     inside the call and never stored in a variable that outlives it.
  2. `fetch(url, { headers, signal })`. A rejection is handled: when `signal?.aborted` or
     the error is a `DOMException` named `AbortError`, rethrow it unchanged; any other
     rejection (a `TypeError` for refused connections and CORS blocks) becomes
     `ApiError({ code: 'ERR_NETWORK', message: 'The backend is unreachable.' })` without a
     status.
  3. Non-2xx: read the body as text and try `JSON.parse`. If it is an object with string
     `error-code` and `error-message`, throw `ApiError({ status, code, message })` from them.
     Otherwise throw `ApiError({ status, code: 'ERR_UNEXPECTED_RESPONSE', message: 'The
     backend answered with an unexpected response (HTTP <status>).' })`.
  4. 2xx: parse the body as JSON; a parse failure (including an empty body) throws
     `ApiError({ status, code: 'ERR_INVALID_RESPONSE', message: 'The backend response was
     not valid JSON.' })`. Otherwise return the parsed value.
  5. A 401 is a normal `ApiError` like any other. No sign-out here.
- **`useApiClient.ts`**: `useApiClient(): ApiClient` reads `useConfig().backendUrl` and
  returns `useMemo(() => createApiClient(backendUrl), [backendUrl])`. Feature hooks in later
  features call it inside `queryFn`.
- **`queryClient.ts`**:
  ```ts
  export const MAX_RETRIES = 2;
  export function shouldRetry(failureCount: number, error: unknown): boolean {
    if (error instanceof ApiError && error.status !== undefined && error.status >= 400 && error.status < 500) return false;
    return failureCount < MAX_RETRIES;
  }
  export function createQueryClient(): QueryClient {
    return new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: shouldRetry, refetchOnWindowFocus: false } } });
  }
  ```
  TanStack Query calls `retry(failureCount, error)` with `failureCount` starting at 0 for the
  first failure, so `failureCount < 2` gives at most two retries (three attempts in total).
  Network errors (`ApiError` without status) and 5xx retry. No feature query is added.

### TK-17 Shell, providers and routes

- **Packages**: `react-router` (exact, in the table; `react-router-dom` is not used).
- **`pages/*`**: each page exports a named component with a heading only:
  `<Typography variant="h4" component="h1">Welcome</Typography>` (Landing), `Login`,
  `Profile`, `Not found`. No API call, no Auth0 call.
- **`router.tsx`**:
  ```ts
  const LandingPage = lazy(() => import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage })));
  // LoginPage, ProfilePage, NotFoundPage the same way
  export const routes: RouteObject[] = [{
    path: '/', element: <AppLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  }];
  export const createAppRouter = () => createHashRouter(routes);
  ```
  Tests build `createMemoryRouter(routes, { initialEntries: [route] })` from the same
  `routes`, so the production route tree is what is tested. With hash routing, `/#/login`
  matches the route `/login`.
- **`AppLayout.tsx`**: `<><TopBar /><Box component="main"><ErrorBoundary key={pathname}>
  <Suspense fallback={<LoadingState />}><Outlet /></Suspense></ErrorBoundary></Box></>`.
  `pathname` comes from `useLocation()`. The `key` remounts the boundary on navigation, so a
  caught error is cleared when the user goes to another route (Requirement 5.6). The TopBar is
  outside the boundary, so it stays visible (Requirement 5.2).
- **`TopBar.tsx`**: `<AppBar position="static" color="default" elevation={0}><Toolbar>`
  with the title as a `Typography` `component="div"` (not a heading, so each page keeps one
  `h1`) holding the text "Hello Software Testing", a flexible spacer, the
  `ColorSchemeToggle` and `<Button component={RouterLink} to="/login">Login</Button>`.
  Accessible names: the Login button has the visible text "Login", the toggle has its
  `aria-label`. FT-8 and FT-10 later replace the Login button by Profile and Logout for
  signed-in users.
- **`ErrorBoundary.tsx`**: class component with `state { hasError }`,
  `static getDerivedStateFromError() { return { hasError: true }; }` and
  `componentDidCatch(error, info) { console.error(error, info.componentStack); }`. When
  `hasError`, it renders `<Alert severity="error" role="alert">Something went wrong. Reload
  the page or try again later.</Alert>`. The error object and stack are never rendered.
- **`LoadingState.tsx`**: `<Box role="status" aria-label="Loading content"><CircularProgress
  aria-hidden /></Box>`. The status role gives it an accessible name for tests and screen
  readers.
- **`providers.tsx`**:
  ```tsx
  export function Providers({ config }: { config: AppConfig }) {
    const [queryClient] = useState(createQueryClient);
    const [router] = useState(createAppRouter);
    return (
      <ConfigProvider config={config}>
        <AppThemeProvider>
          {/* FT-8: Auth0Provider goes here, see src/auth/README.md */}
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </AppThemeProvider>
      </ConfigProvider>
    );
  }
  ```
  `useState` with an initializer function keeps one client and one router for the lifetime of
  the component (Requirement 9.5).
- **`App.tsx`**: `export function App({ config }: { config: AppConfig }) { return <Providers
  config={config} />; }`. **`bootstrap.tsx`** renders `<StrictMode><App config={config}
  /></StrictMode>`; the `ConfigErrorScreen` path is unchanged and uses no theme, router or
  Query_Client (Requirement 6.5).
- **`src/auth/README.md`**: states that FT-8 adds `Auth0Provider` (from
  `useConfig().idp.auth0`, `cacheLocation: 'memory'`, `useRefreshTokens: true`) here, mounted
  between `AppThemeProvider` and `QueryClientProvider`, and that `@auth0/auth0-react` is
  installed by FT-8.

### Test helper changes (`src/test/`)

- **`matchMedia.ts`**: jsdom has no `window.matchMedia`. `setup.ts` installs a stub in
  `beforeEach` that reports `prefers-color-scheme: light`; `setSystemColorScheme('dark')`
  switches the stub and fires its change listeners. It is reset in `afterEach`.
- **`authStub.tsx`**: a small context `AuthStubContext` with `{ isAuthenticated: false,
  isLoading: false, user: undefined }`, `AuthStubProvider({ value, children })` and
  `useAuthStub()`. It does not import `@auth0/auth0-react` and makes no request. FT-8 replaces
  it with a mock of the real hook.
- **`utils.tsx`**:
  ```tsx
  export function renderWithProviders(ui: ReactElement, options: {
    config?: AppConfig; route?: string; fullApp?: boolean; auth?: AuthStubValue;
  } = {}): RenderResult & { queryClient: QueryClient }
  ```
  Order, outermost first: `ConfigProvider`, `AppThemeProvider`, `AuthStubProvider`,
  `QueryClientProvider` (a fresh `createQueryClient()` with `defaultOptions.queries.retry =
  false` per call), then a router. With `fullApp: true` the router is `RouterProvider` with
  `createMemoryRouter(routes, { initialEntries: [route] })` and `ui` is ignored; otherwise
  `<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>`. Defaults: `config =
  validConfig`, `route = '/'`, `fullApp = false`. The unhandled-request policy is already
  `onUnhandledFrame: 'error'` in `setup.ts` and stays.

## Data models

| Type | Fields |
| --- | --- |
| `ColorRoles` | the 20 role strings above |
| `ApiError` | `status: number \| undefined`, `code: string`, `message: string` |
| `BackendErrorBody` | `{ 'error-code': string; 'error-message': string }`, checked at runtime by a type guard in `client.ts` (no Zod needed for two strings) |
| `GetOptions` | `{ token?: string; signal?: AbortSignal }` |

## Error handling

| Situation | Behaviour |
| --- | --- |
| Backend non-2xx with `{error-code, error-message}` | `ApiError` with `status`, `code`, `message` from the body |
| Backend non-2xx with any other body | `ApiError` `ERR_UNEXPECTED_RESPONSE`, with the status |
| 2xx with invalid or empty JSON | `ApiError` `ERR_INVALID_RESPONSE`, with the status |
| `fetch` rejects (refused, CORS, offline) | `ApiError` `ERR_NETWORK`, no status, message "The backend is unreachable." |
| Request aborted | the `AbortError` is rethrown unchanged |
| 401 | `ApiError`, no sign-out (FT-12) |
| Rendering error in a page | `ErrorBoundary` alert, top bar stays, error logged with `console.error` |
| Lazy page still loading | `LoadingState` inside the layout |
| Unknown hash path | `NotFoundPage` (heading "Not found") |
| Invalid `config.json` | unchanged: `ConfigErrorScreen`, plain HTML, no theme or router |

## Testing strategy

Unit and component tests use Vitest, Testing Library and MSW (Requirement 11). Queries use
roles and accessible names. No test touches the network except through MSW.

| Test file | Cases |
| --- | --- |
| `theme/contrast.test.ts` | `onPrimary/primary`, `onSurface/surface`, `onError/error` ratio >= 4.5 in light and dark; seed color is named; `theme` has both color schemes and `cssVariables` |
| `theme/ColorSchemeToggle` (in `layouts/AppLayout/ColorSchemeToggle.test.tsx`) | system light then label "Switch to dark theme"; system dark then "Switch to light theme"; click switches the scheme and the label; keyboard (Tab, Enter) toggles; nothing written to `localStorage`, `sessionStorage` or `document.cookie` |
| `api/client.test.ts` | URL for `backendUrl` with and without a trailing slash (`joinUrl` table); returns parsed JSON; bearer header present or absent; `Accept` header; abort rethrown unchanged; `AbortSignal` reaches `fetch`; typed 401 `ERR_TOKEN_REQUIRED`; non-2xx with HTML body; 2xx with invalid JSON; network error through `HttpResponse.error()`; token not kept (second call without token sends no header) |
| `api/queryClient.test.ts` | `shouldRetry` table (4xx never; 5xx and network at counts 0, 1, 2); defaults `staleTime` 60000 and `refetchOnWindowFocus` false; a failing 500 query is called 3 times and a 404 query once (with `retryDelay` set to 0); two calls to `createQueryClient` return different instances |
| `components/ErrorBoundary/ErrorBoundary.test.tsx` | children render; thrown error shows `role="alert"` without the message or stack; `console.error` called |
| `components/LoadingState/LoadingState.test.tsx` | `role="status"` named "Loading content" |
| `pages/*.test.tsx` | each page renders its heading and calls no `fetch` |
| `layouts/AppLayout/AppLayout.test.tsx` | `fullApp` rows `/`, `/login`, `/profile`, `/nope`: heading and top bar and `main` landmark; Login button navigates to `/login`; a throwing route keeps the top bar and then recovers after navigation; lazy fallback visible before the page resolves |
| `app/router.test.tsx` | `createAppRouter()` uses the hash: after `router.navigate('/login')` `window.location.hash` is `#/login`; back and forward restore the pages |
| `app/providers.test.tsx` | provider order observed through `useConfig()` inside a theme-aware child; one Query_Client across re-renders |
| `app/App.test.tsx`, `app/bootstrap.test.tsx` | updated: valid config renders the shell heading "Welcome" with the top bar; bad config still renders the error screen only |
| `test/utils.test.tsx` | defaults (`route '/'`, signed-out stub, retries off, fresh client per call); `fullApp` renders the route tree; unhandled request fails the test |

The Playwright cases TC-THEME-01 and 02 and TC-SHELL-01 to 05 are automated in TK-41 to
TK-45 and are not part of this spec. The lint, format, typecheck, build and `check:pins`
chain is verified by commands on a clean copy of `frontend/`.

## Correctness properties

These are example tables, not generated tests, because the input space is small and the repo
has no property-testing library (YAGNI).

- Property 1: for any `backendUrl` with zero, one or several trailing slashes and any path
  that starts with a slash, `joinUrl` returns a URL with exactly one slash between them and
  the same path. Validates Requirements 7.1 and 7.2.
- Property 2: for any failure count `n` and any `ApiError` with status 400 to 499,
  `shouldRetry(n, error)` is `false`; for any network error or status >= 500 it is `true`
  exactly when `n < 2`. Validates Requirements 9.2 and 9.3.
- Property 3: for any non-2xx response, `client.get` rejects with an `ApiError` (never
  resolves, never rejects with another error type), unless the request was aborted. Validates
  Requirements 8.1, 8.2, 8.4 and 8.6.
- Property 4: for any hash path, the app renders exactly one `h1` inside the `main` landmark
  and the top bar. Validates Requirements 3.1 to 3.5 and 4.1.

## Risks

- **MUI 9 color scheme API.** `useColorScheme`, `colorSchemes` and `storageManager={null}`
  are used as documented for MUI 7 and later. Verify against the installed 9.6.0 typings
  when writing `AppThemeProvider`; if `storageManager={null}` is not accepted, the fallback
  is a custom `StorageManager` that stores nothing.
- **System mode in tests.** `useColorScheme()` reads `matchMedia`. Without the stub in
  `setup.ts`, every test that mounts the theme fails. The stub is installed for all tests.
- **react-refresh lint rule.** Files that export a component and a non-component (for
  example `ErrorBoundary` with constants, `router.tsx` with `routes` and `createAppRouter`)
  may trigger `react-refresh/only-export-components`. Keep components in their own files and
  export only components from `.tsx` files that hold them; `routes` lives in `router.tsx`
  which exports no component, so it is fine.
- **Router tests in jsdom.** `createHashRouter` reads `window.location.hash`. Tests reset
  `window.location.hash` to `''` in `afterEach` so they stay independent.
- **Coverage thresholds.** New code is covered by the tests above. `fonts.ts` and `src/auth/`
  have no executable statements that matter; if `fonts.ts` lowers coverage it is excluded
  like `main.tsx`.
- **Pinned versions.** `@fontsource/roboto` is the only package that needs a new table row.
  `@auth0/auth0-react` stays in the table and is installed by FT-8; its "Installed by"
  column changes from TK-17 to FT-8.
