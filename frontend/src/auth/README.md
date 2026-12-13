# auth

Login, logout and silent login with Auth0 (FT-8, FT-13). Behaviour is described in
[design.md](../../design/design.md#login-and-logout).

| File                        | Holds                                                   |
| --------------------------- | ------------------------------------------------------- |
| `AuthProvider.tsx`          | `Auth0Provider` configured from `useConfig().idp.auth0` |
| `loginFailure.ts`           | The failed-login message and the callback check         |
| `LoginFailureRedirect.tsx`  | Sends a failed callback to `/#/login`                   |
| `hintCookie.ts`             | Whether this browser logged in before                   |
| `useSilentLoginFallback.ts` | The one full-page `prompt=none` check                   |

Use `useAuth0()` for the state. Tokens stay in memory: never set `cacheLocation` to
`localstorage`.
