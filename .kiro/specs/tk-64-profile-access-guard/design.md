# Design Document: TK-64 Profile access guard

Spec: [requirements.md](requirements.md). Work only in `frontend/`.

## Overview

A route guard decides what `/profile` renders. The return path travels through the login as
router state, then as the SDK's `appState`.

```text
/#/profile (visitor) ─▶ /#/login  state {from:'/profile'}
  ─▶ loginWithRedirect({appState:{from}}) ─▶ Auth0 ─▶ /?code&state
  ─▶ onRedirectCallback(appState) keeps the path ─▶ app navigates to /#/profile
```

## Components

| File | Change |
| --- | --- |
| `src/auth/RequireAuth.tsx` (new) | `isLoading` → `LoadingState`; not authenticated → `<Navigate to="/login" replace state={{ from: pathname }}>`; else `<Outlet />` |
| `src/app/router.tsx` | `profile` is a child of a `RequireAuth` route |
| `src/auth/returnPath.ts` (new) | `returnPathFrom(value)`: `'/profile'` or `undefined`; reads router state and `appState` |
| `src/pages/LoginPage.tsx` | Passes `appState: { from }` to `loginWithRedirect` when the state has a return path |
| `src/auth/AuthProvider.tsx` | `onRedirectCallback`: clean the address as the SDK does by default (`history.replaceState` to the pathname) and keep the return path in a context |
| `src/layouts/AppLayout/AppLayout.tsx` | Show `LoadingState` while a return path is pending, navigate to it (`replace`), then clear it |
| `src/auth/useReturnAfterLogin.ts` (new) | Used by `AppLayout`: navigates to the pending path |
| `src/auth/LoginFailureRedirect.tsx` | Keeps `appState.from` in the login page state on failure |
| `src/auth/loginFailure.ts` | Add `/profile` to `SILENT_LOGIN_PATHS` |

## Decisions

- **Why not `appState.returnTo`:** the SDK writes it into the address as a path. A hash router
  created before the callback does not notice a `replaceState`, so the app navigates through the
  router instead.
- **Why hold the loading state:** otherwise the landing page renders first and calls
  `/greeting` for a user who is on the way to the profile page.
- **Silent check:** `useSilentLoginFallback` decides while `AppLayout` renders, before the guard
  mounts, so the guard cannot redirect first.
- **Logout:** `logout()` leaves the app with a full redirect to Auth0, so the guard needs no
  special case.

## Testing

Vitest with `AuthStubProvider`:

- Guard: loading, visitor (redirect and replace), signed in.
- `returnPathFrom`: `/profile`, other paths, URLs, missing values.
- Login page and failed login carry the path; the callback navigates to it.
- Update `router.test.tsx`, `AppLayout.test.tsx` and `utils.test.tsx`, which open `/profile`
  signed out.
