# auth

Login, logout and silent login with Auth0 (FT-8, FT-13), and the profile guard (FT-10). Behaviour is described in
[design.md](../../design/design.md#login-and-logout).

| File                        | Holds                                                   |
| --------------------------- | ------------------------------------------------------- |
| `AuthProvider.tsx`          | `Auth0Provider` configured from `useConfig().idp.auth0` |
| `loginFailure.ts`           | The failed-login message and the callback check         |
| `LoginFailureRedirect.tsx`  | Sends a failed callback to `/#/login`                   |
| `hintCookie.ts`             | Whether this browser logged in before                   |
| `useSilentLoginFallback.ts` | The one full-page `prompt=none` check                   |
| `RequireAuth.tsx`           | Sends a visitor from a guarded page to `/#/login`       |
| `returnPath.ts`             | Which page a login may return to, and its context       |
| `useReturnAfterLogin.ts`    | Goes there after the login callback                     |

Use `useAuth0()` for the state. Tokens stay in memory: never set `cacheLocation` to
`localstorage`.
