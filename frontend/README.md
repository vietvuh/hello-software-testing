# Frontend

The web UI of the `hello-software-testing` example app: a React 19 + Material UI (Material 3
theme) single-page app, served by nginx, that logs users in with Auth0 and calls the backend.

> Status: design. The code is built by [FT-2](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md).
> Until then, this folder holds the design only.

## Start here

| Document | What it covers |
| --- | --- |
| [design/product.md](design/product.md) | What the frontend does as a service: responsibilities, pages, dependencies |
| [design/tech.md](design/tech.md) | Tech stack, `config.json`, scripts, CI pipeline |
| [design/design.md](design/design.md) | Project layout, conventions, start-up and auth flow, theme, testing |

`frontend/design/` is the **source of truth** for the frontend. Update it in the same pull
request when the frontend changes.

## Pages

| Page | URL | Visitor | Signed in |
| --- | --- | --- | --- |
| Landing | `/` | Welcome message, **Login** button | "Hello <name>", **Profile** and **Logout** |
| Login | `/#/login` | **Login** button (Auth0) | Sent to `/` |
| Profile | `/#/profile` | Redirected to `/#/login` | User information from the ID token |

## Build and run locally

> Written against the planned design. FT-2 checks every step once the code lands.

### Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| Node.js | from `.nvmrc` (26 LTS) | Build, dev server, tests |
| pnpm | from `packageManager`, via Corepack | Installing dependencies |
| Docker | recent | Container build and run |
| A running backend | `http://localhost:8000` | Data on the landing page ([backend/README.md](../backend/README.md)) |
| An Auth0 SPA application | callback, logout URL and web origin `http://localhost:3000` | Login ([Auth0 guide](../docs/references/Auth0-Getting-Started.md), FT-3) |

### 1. Install

```bash
cd frontend
corepack enable        # once per machine
nvm use                # or install the Node version in .nvmrc
pnpm install
```

### 2. Configure

Edit `public/config.json` (local defaults, public values only, never a secret). In Docker Compose or
Kubernetes this file is replaced at runtime by a mounted file or ConfigMap:

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "your-tenant.us.auth0.com",
      "clientId": "your-spa-client-id",
      "audience": "https://hello-software-testing-api",
      "redirectUri": "http://localhost:3000/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

The backend must allow the frontend origin: `CORS_ALLOWED_ORIGINS=http://localhost:3000`.

### 3. Develop

```bash
pnpm dev               # http://localhost:3000, hot reload
pnpm test              # tests in watch mode
```

### 4. Check before a pull request (same as CI)

```bash
pnpm format:check && pnpm lint --max-warnings=0 && pnpm typecheck && pnpm test:ci && pnpm build
```

The pre-commit hook (Husky + lint-staged) formats and lints staged files automatically.

### 5. Run the production build in Docker

```bash
docker build -t hello-fe .
docker run --rm -p 3000:3000 \
  -v "$PWD/public/config.json:/usr/share/nginx/html/config.json:ro" hello-fe
```

Or the published image: `ghcr.io/vietvuh/hello-software-testing/fe:latest` with the same
`docker run` options. To run frontend and backend together, use Docker Compose from the repo
root (EP-3, FT-6).

### 6. Try it

1. Open http://localhost:3000: the welcome message from the backend appears.
2. Click **Login**, sign in with an Auth0 test user: you return to `/` with "Hello <name>".
3. Click **Profile**: your name, email and picture.
4. Open a new tab on http://localhost:3000: you are signed in again without clicking (silent
   login, FT-13).
5. **Logout**, then open http://localhost:3000/#/profile: you are sent to the Login page.

### Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| "Configuration error" screen | `config.json` missing or invalid (check the browser console for the Zod message) |
| Welcome message does not load | Backend not running, wrong `backendUrl`, or CORS not allowing `http://localhost:3000` |
| Auth0 says "Callback URL mismatch" | Add `http://localhost:3000` to the Auth0 application's allowed URLs |
| Silent login never works | Browser blocks third-party cookies; see FT-13 mitigations |
| Port 3000 busy | Stop the other process, or change the port in `vite.config.ts` and Auth0 settings |

## Related

- Project rules for humans and AI agents: [AGENTS.md](../AGENTS.md)
- Project-wide steering: [.kiro/steering/](../.kiro/steering/) (`product.md`, `tech.md`,
  `design.md`, `frontend.md`)
- Requirements: [docs/requirements/](../docs/requirements/README.md)
- Backlog: [FT-2](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md),
  [EP-2 Landing page](../docs/epics-and-stories/EP-2-landing-page/README.md),
  [EP-4 Authentication](../docs/epics-and-stories/EP-4-authentication-and-authorization/README.md),
  [EP-5 Profile page](../docs/epics-and-stories/EP-5-profile-page/README.md)
- Original design input: [docs/references/frontend-techstack-and-layout.md](../docs/references/frontend-techstack-and-layout.md)
- Backend: [backend/README.md](../backend/README.md)
