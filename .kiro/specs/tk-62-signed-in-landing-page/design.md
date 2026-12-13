# Design Document

## Overview

```text
LandingPage
  ├─ SDK loading ──▶ LoadingState
  ├─ visitor ──────▶ WelcomeMessage  ── GET /hello
  └─ signed in ────▶ Greeting        ── getAccessTokenSilently() ── GET /greeting (Bearer)
                        ├─ pending ──▶ LoadingState
                        ├─ message ──▶ heading
                        ├─ session over ──▶ logout({ openUrl: false }) ──▶ visitor
                        └─ other error ──▶ alert
```

Requirements: [requirements.md](requirements.md).

## Components (`frontend/`)

| File | Change | Requirement |
| --- | --- | --- |
| `src/features/greeting/useGreeting.ts` | New: token, then `GET /greeting` | 1, 5.1 |
| `src/features/greeting/Greeting.tsx` | New: the states, and the sign-out | 1, 3, 4 |
| `src/features/greeting/index.ts` | New | |
| `src/api/readMessage.ts` | Moved out of `useWelcomeMessage`, used by both | 4.1 |
| `src/features/greeting/sessionOver.ts` | Turns an SDK "log in again" error into a 401 | 3.1, 3.3 |
| `src/pages/LandingPage.tsx` | Visitor or signed in | 1.3 |
| `src/layouts/AppLayout/TopBar.tsx` | **Profile** link before **Logout** | 2 |
| `src/test/authStub.tsx` | `signedIn` gets `getAccessTokenSilently` | 5.3 |

```ts
// useGreeting.ts (sketch)
const { getAccessTokenSilently, user } = useAuth0();
useQuery({
  queryKey: ['greeting', user?.sub],          // never the token
  queryFn: async ({ signal }) => {
    // login_required / missing_refresh_token become ApiError 401: no retry, sign out
    const token = await getAccessTokenSilently().catch((e) => { throw asSessionError(e); });
    return readMessage(await api.get<unknown>('/backend/v0/greeting', { token, signal }));
  },
});
```

```tsx
// Greeting.tsx: sign out once, and drop the cached greeting
useEffect(() => {
  if (!isSessionOver(error)) return;
  void logout({ openUrl: false }).then(() => {
    queryClient.removeQueries({ queryKey: ['greeting'] });
  });
}, [error]);
```

## Decisions

| Decision | Why | Not chosen |
| --- | --- | --- |
| `logout({ openUrl: false })` | Clears the tokens and the hint cookie and updates the state, with no redirect | Full logout: throws the user out of the app for something they did not do |
| Handle `401` in the greeting feature | It is the only private call | An interceptor in the API client: more machinery for one caller |
| Show the loading state while signing out | No flash of an error before the visitor view | Show the alert first |

**No loop.** After the local sign-out the hint cookie is gone, so no silent login runs on the
next load, and the full-page fallback decided once when the app started. Clicking **Login**
may sign in again at once (the Auth0 session is still there); a second `401` signs out again
and waits for the next click.

## Error handling

| What fails | Shown | Signed in |
| --- | --- | --- |
| `401`, `login_required`, `missing_refresh_token` | visitor view | no |
| `500` or network (after two retries) | alert | yes |
| `200` without a message, body not JSON | alert | yes |

## Correctness properties

1. `/greeting` is never called without a token.
2. A visitor never causes a private call.
3. The token appears only in the `Authorization` header.
4. After a sign-out no greeting is left.

## Testing strategy

| Level | What |
| --- | --- |
| Unit | The header holds the token; each row of the error table; loading; markup as text; Profile link; visitor unchanged |
| E2E | TC-LAND-08 to 18 (TK-63) |
| By hand | Login, greeting, Profile, Logout on the real tenant |

TK-62 alone makes TC-SILENT-08 fail (it calls the real backend with stub tokens), so it is
merged together with the TK-63 stub change.

## Results

| Run | Result |
| --- | --- |
| Unit tests, lint, types, format, build, pins | pass (157 tests) |
| TC-LAND-08 to 15 behaviour, Auth0 and backend stubbed | pass |
| Real tenant: greeting after login and reload, Profile, Logout | pass |
| Existing E2E, frontend on 5173 and backend from source | 78 passed; TC-SILENT-08 (2 rows) fails as above |
