# Frontend

The web UI of the `hello-software-testing` example app: a React 19 + Material UI (Material 3
theme) single-page app, served by nginx, that logs users in with Auth0 and calls the backend.

> Status: scaffolded ([FT-2](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md),
> TK-11 and TK-12). The Vite + React + TypeScript project installs, type-checks, builds and
> serves on port 5173 with a placeholder page. Config loading, lint, format, tests, theme,
> routes, Docker and login arrive with later FT-2 tasks and later features; steps that need
> them are marked "works after TK-<n>".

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

> Install, develop (`pnpm dev`, `pnpm build`, `pnpm typecheck`) were walked on the scaffold
> (Node 26.15.0, pnpm 12.29.0). Steps marked "works after TK-<n>" need a later task.

### Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| Node.js | from `.nvmrc` (26 LTS) | Build, dev server, tests |
| pnpm | from `packageManager`, via Corepack | Installing dependencies |
| Docker | recent | Container build and run |
| A running backend | `http://localhost:8000` | Data on the landing page ([backend/README.md](../backend/README.md)) |
| An Auth0 SPA application | callback, logout URL and web origin `http://localhost:5173` | Login ([Auth0 guide](../docs/references/Auth0-Getting-Started.md), FT-3) |

### 1. Install

```bash
cd frontend
nvm use                          # reads .nvmrc (26); install it first with `nvm install 26`
npm i -g corepack                # once per Node install: Node 26 does not bundle Corepack
corepack enable                  # once per Node install, makes `pnpm` use `packageManager`
export COREPACK_ENABLE_DOWNLOAD_PROMPT=0   # avoids a hang on the download prompt
pnpm install --frozen-lockfile   # exact versions from pnpm-lock.yaml
```

`pnpm install` fails with an engine error on Node below 26. pnpm 12 ignores `engine-strict`
and `save-exact` in `.npmrc`, so `pnpm-workspace.yaml` sets `engineStrict` and `saveExact`
(the `.npmrc` copies stay for npm and older pnpm). Problems: see Troubleshooting.

### 2. Configure (works after TK-15)

`public/config.json` does not exist yet and the app does not read it until TK-15. Then edit it (local defaults, public values only, never a secret). In Docker Compose or
Kubernetes this file is replaced at runtime by a mounted file or ConfigMap:

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "your-tenant.us.auth0.com",
      "clientId": "your-spa-client-id",
      "audience": "https://hello-software-testing-api",
      "redirectUri": "http://localhost:5173/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

The backend must allow the frontend origin: `CORS_ALLOWED_ORIGINS=http://localhost:5173`.

### 3. Develop

```bash
pnpm dev               # http://localhost:5173, hot reload (a placeholder heading until TK-17+)
pnpm preview           # serve the production build on 5173 (run pnpm build first)
pnpm test              # works after TK-14: tests in watch mode
```

The dev server uses `strictPort`: if 5173 is busy it exits with an error instead of picking
another port.

### 4. Check before a pull request (same as CI)

Works today:

```bash
pnpm typecheck && pnpm build
```

Pin check (fails on `^` or `~` in `package.json`, a `.nvmrc` other than `26`, a
`design/tech.md` pinned-versions row without an exact version, or an installed package that
differs from its pin):

```bash
pnpm check:pins
```

The full CI check works after TK-13 (format, lint) and TK-14 (tests). Until then those
scripts print the task that provides them and exit 1:

```bash
pnpm format:check && pnpm lint --max-warnings=0 && pnpm typecheck && pnpm test:ci && pnpm build
```

The pre-commit hook (Husky + lint-staged) formats and lints staged files automatically
(works after TK-13).

### 5. Run the production build in Docker (works after TK-19)

```bash
docker build -t hello-fe .
docker run --rm -p 5173:5173 \
  -v "$PWD/public/config.json:/usr/share/nginx/html/config.json:ro" hello-fe
```

Or the published image: `ghcr.io/vietvuh/hello-software-testing/fe:latest` with the same
`docker run` options. To run frontend and backend together, use Docker Compose from the repo
root (EP-3, FT-6).

### 6. Try it

Today, open http://localhost:5173 after `pnpm dev`: the placeholder heading appears. The
rest works after the features named below.

1. Open http://localhost:5173: the welcome message from the backend appears (works after FT-4).
2. Click **Login**, sign in with an Auth0 test user: you return to `/` with "Hello <name>"
   (works after FT-8 and FT-12).
3. Click **Profile**: your name, email and picture (works after FT-11).
4. Open a new tab on http://localhost:5173: you are signed in again without clicking (silent
   login, works after FT-13).
5. **Logout**, then open http://localhost:5173/#/profile: you are sent to the Login page
   (works after FT-10).

### Troubleshooting

| Symptom | Likely cause and fix |
| --- | --- |
| `pnpm: command not found`, or `corepack: command not found` | Node 26 has no bundled Corepack. Run `npm i -g corepack`, then `corepack enable`, under `nvm use 26` |
| `pnpm install` hangs with no output | Corepack waits for a download prompt. `export COREPACK_ENABLE_DOWNLOAD_PROMPT=0` and rerun |
| pnpm fails with a Corepack signature, key or cache error | Stale `~/.cache/node/corepack` entry. Use a fresh cache: `COREPACK_HOME=$(mktemp -d) pnpm install`, or delete that folder |
| `pnpm install` only warns about the Node version, or fails with an engine error | Wrong Node. Run `nvm use` in `frontend/` (needs 26). On Node below 26 the install must fail; if it only warns, check that `pnpm-workspace.yaml` has `engineStrict: true` (pnpm 12 ignores `engine-strict` in `.npmrc`) |
| `pnpm add` writes `^` ranges | `saveExact` is missing from `pnpm-workspace.yaml`; pnpm 12 ignores `save-exact` in `.npmrc`. Pins must stay exact |
| `pnpm lint`, `format:check`, `test` exit 1 with "added by TK-n" | Expected: stub scripts until TK-13 and TK-14 |
| `pnpm dev` exits with "Port 5173 is already in use" | `strictPort` is on. Stop the other process; Auth0 and CORS settings expect 5173 |
| "Configuration error" screen (works after TK-15) | `config.json` missing or invalid (check the browser console for the Zod message) |
| Welcome message does not load (works after FT-4) | Backend not running, wrong `backendUrl`, or CORS not allowing `http://localhost:5173` |
| Auth0 says "Callback URL mismatch" (works after FT-8) | Add `http://localhost:5173` to the Auth0 application's allowed URLs |
| Silent login never works (works after FT-13) | Browser blocks third-party cookies; see FT-13 mitigations |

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
