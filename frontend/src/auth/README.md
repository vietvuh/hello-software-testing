# auth

Placeholder. FT-8 adds `Auth0Provider` (from `@auth0/auth0-react`) here.

- Config: `useConfig().idp.auth0` (`domain`, `clientId`, `audience`, `redirectUri`, `scope`).
- Options: `cacheLocation: 'memory'`, `useRefreshTokens: true`. Tokens never go to
  `localStorage`, `sessionStorage` or cookies.
- Mount point: in `src/app/providers.tsx`, between `AppThemeProvider` and
  `QueryClientProvider` (see the FT-8 comment there).
- `@auth0/auth0-react` is installed by FT-8, not by FT-2.
