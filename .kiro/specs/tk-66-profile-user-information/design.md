# Design Document: TK-66 Profile user information

Spec: [requirements.md](requirements.md). Work only in `frontend/`.

## Overview

A `features/profile` folder, like `features/greeting`. A pure function turns the SDK's `user`
into what the card shows; the component only renders it.

```text
useAuth0().user ──▶ toProfile(user) ──▶ ProfileCard
getIdTokenClaims() ──▶ exp ──────────▶   "Session expires"
```

## Components

| File | Holds |
| --- | --- |
| `src/features/profile/toProfile.ts` | `name`, `nickname`, `email`, `emailVerified`, `userId`, `pictureUrl`, `initials`; anything blank or not a string becomes `undefined`; `pictureUrl` only for `https` |
| `src/features/profile/useSessionExpiry.ts` | `getIdTokenClaims()` → `exp` as a `Date` |
| `src/features/profile/ProfileCard.tsx` | MUI `Card`, `Avatar`, `Chip`, a description list |
| `src/features/profile/index.ts` | Exports `ProfileCard` |
| `src/pages/ProfilePage.tsx` | The `h1` and the card |

## Markup

- Name: `h2`.
- Rows: `<dl>` with `<dt id>` and, inside `<dd>`, a `role="group"` labelled by the `dt`, so a test
  finds a value by role `group` and its label. A `dd` itself gets no accessible name in browsers.
- Avatar: `<Avatar role="img" aria-label="Profile picture" src={pictureUrl} alt="">`. MUI falls
  back to its children (initials, else its person icon) when the image fails.
- Expiry: `Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })`.
- Long values: `overflow-wrap: anywhere`.

## Security

React escapes text, and no `dangerouslySetInnerHTML` is used. The hook returns only `exp`,
never the claims object with `__raw`. The existing `Referrer-Policy` covers the picture
request, and the CSP has no `img-src` limit.

## Testing

Vitest with `AuthStubProvider` (the stub gets `user` and `getIdTokenClaims`):

- `toProfile`: every partition of the test design, and non-string claims.
- `ProfileCard`: values, fallbacks, badge, picture and its error event, expiry, no token text.
