# Frontend: product

What the frontend does as a service. Page behaviour and API contracts are in
[.kiro/steering/product.md](../../.kiro/steering/product.md).

## Role in the system

The frontend is the **web UI service**: a React single-page application (SPA) served as
static files by nginx in its own container.

```text
Browser ──GET static files, /config.json──▶ frontend (nginx :5173)
   │
   ├──redirect / silent login (Auth Code + PKCE)──▶ Auth0
   └──HTTP/JSON, Bearer access token──────────────▶ backend (:8000) /backend/v0/*
```

The container only serves files; all logic runs in the browser. It holds no server-side
state and no secrets, so it can be scaled or replaced freely.

## Responsibilities

| The frontend does                                                                                                      | The frontend does not                                                |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Load runtime settings from `/config.json` before rendering                                                             | Bake environment settings into the build                             |
| Show the landing page: welcome message for visitors, "Hello <name>" for signed-in users                                | Decide who the user is (Auth0 does)                                  |
| Log users in and out with Auth0 (Authorization Code + PKCE), and sign them in silently while their Auth0 session lasts | Store tokens in `localStorage`, `sessionStorage` or readable cookies |
| Call the backend with the access token for private APIs                                                                | Verify tokens (the backend does)                                     |
| Show the Profile page from the ID token claims, redirecting visitors to Login                                          | Call the backend for profile data                                    |
| Handle loading and error states (backend down, invalid config, login errors)                                           | Show raw tokens                                                      |

## Pages

| Page    | URL          | Feature                           |
| ------- | ------------ | --------------------------------- |
| Landing | `/`          | FT-4 (visitor), FT-12 (signed in) |
| Login   | `/#/login`   | FT-8, FT-13                       |
| Profile | `/#/profile` | FT-10, FT-11                      |

## Dependencies

- **Backend**: `GET /backend/v0/hello` (public), `GET /backend/v0/greeting` (Bearer).
- **Auth0**: Universal Login, `/authorize`, `/oauth/token`, `/oidc/logout`, silent
  authentication.
- **Runtime config**: `/config.json`, provided per environment.

## Quality targets

| Attribute     | Target                                                                                                                       |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Security      | Tokens in memory only; only public values in `config.json`; no secrets in the image                                          |
| Accessibility | Buttons, headings and form controls have accessible names (needed for role-based Playwright locators); `jsx-a11y` lint clean |
| Testability   | Behaviour covered by component tests (Vitest + Testing Library + MSW) and E2E (Playwright)                                   |
| Coverage      | ≥ 80% lines/statements/functions, ≥ 70% branches to start                                                                    |
| Image         | Small static nginx image, non-root                                                                                           |

## Deployment

- Image: `ghcr.io/vietvuh/hello-software-testing/fe` (tags: commit SHA and `latest`).
- The same image runs everywhere; each environment mounts its own `config.json`.
- Now: local Docker Compose (EP-3). Later environments are future work.
