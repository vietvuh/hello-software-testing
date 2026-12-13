# Frontend

The web UI of the `hello-software-testing` example app: a React 19 + Material UI (Material 3
theme) single-page app, served by nginx, that logs users in with Auth0 and calls the backend.

> Status: in progress ([FT-2](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md),
> TK-11 to TK-18 done). The Vite + React + TypeScript project installs, type-checks, builds,
> formats, lints, tests and loads `/config.json` at start-up. It has a Material 3 theme with a
> light/dark toggle, an app shell with a top bar, hash routes, login and logout with Auth0, and an
> API client with a TanStack Query client. The other features arrive later; steps that need them are marked "works after <id>".

## Start here

| Document                               | What it covers                                                             |
| -------------------------------------- | -------------------------------------------------------------------------- |
| [design/product.md](design/product.md) | What the frontend does as a service: responsibilities, pages, dependencies |
| [design/tech.md](design/tech.md)       | Tech stack, `config.json`, scripts, CI pipeline                            |
| [design/design.md](design/design.md)   | Project layout, conventions, start-up and auth flow, theme, testing        |

`frontend/design/` is the **source of truth** for the frontend. Update it in the same pull
request when the frontend changes.

## Pages

| Page    | URL          | Visitor                           | Signed in                                  |
| ------- | ------------ | --------------------------------- | ------------------------------------------ |
| Landing | `/`          | Welcome message, **Login** button | "Hello <name>", **Profile** and **Logout** |
| Login   | `/#/login`   | **Login** button (Auth0)          | Sent to `/`                                |
| Profile | `/#/profile` | Redirected to `/#/login`          | User information from the ID token         |

## Build and run locally

> Install, develop, format, lint, test and build were walked with Node 26.15.0 and pnpm
> 12.29.0. Steps marked "works after <id>" need a later task or feature.

### Prerequisites

| Tool                     | Version                                                     | Needed for                                                               |
| ------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| Node.js                  | from `.nvmrc` (26 LTS)                                      | Build, dev server, tests                                                 |
| pnpm                     | from `packageManager`, via Corepack                         | Installing dependencies                                                  |
| Docker                   | recent                                                      | Container build and run                                                  |
| A running backend        | `http://localhost:8000`                                     | Data on the landing page ([backend/README.md](../backend/README.md))     |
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

### 2. Configure

`public/config.json` is git-ignored (local values). Create it from the committed template,
then edit the placeholders (public values only, never a secret):

```bash
cp public/config.json.tmp public/config.json
```

The app downloads `/config.json` before it renders. If the file is missing or invalid, the
page shows a "Configuration error" screen instead of the app. Changes to the file are picked
up by reloading the page; no rebuild is needed. In Docker Compose or Kubernetes this file is
replaced at runtime by a mounted file or ConfigMap:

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
pnpm dev               # http://localhost:5173, hot reload (placeholder pages: Welcome, Login, Profile)
pnpm preview           # serve the production build on 5173 (run pnpm build first)
pnpm test              # Vitest in watch mode
pnpm test:ci           # single run with coverage (text, lcov, json-summary); fails below 80/80/80/70
pnpm format            # Prettier write; pnpm format:check only checks
pnpm lint              # ESLint; pnpm lint:fix applies fixes
```

The dev server uses `strictPort`: if 5173 is busy it exits with an error instead of picking
another port.

### 4. Check before a pull request (same as CI)

```bash
pnpm format:check && pnpm lint --max-warnings=0 && pnpm typecheck && pnpm test:ci && pnpm build
```

Pin check (fails on `^` or `~` in `package.json`, a `.nvmrc` other than `26`, a
`design/tech.md` pinned-versions row without an exact version, or an installed package that
differs from its pin):

```bash
pnpm check:pins
```

The pre-commit hook (Husky + lint-staged) runs `eslint --fix` and Prettier on staged files.
`pnpm install` enables it through `scripts/prepare.mjs` when `../.git` exists and does
nothing otherwise (CI, Docker).

#### Code map

| Folder         | What it holds                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `src/app/`     | `bootstrap.tsx`, `App.tsx`, `providers.tsx` (Config, Theme, Auth, Query, Router), `router.tsx` |
| `src/theme/`   | Material 3 tokens, `createTheme`, component overrides, bundled Roboto                          |
| `src/layouts/` | `AppLayout` with top bar, color scheme toggle and `<main>`                                     |
| `src/pages/`   | Landing and login pages; Profile and Not found are a heading only                              |
| `src/api/`     | `client.ts` (fetch wrapper), `ApiError`, `queryClient.ts` (retry and cache defaults)           |
| `src/auth/`    | `AuthProvider` (Auth0, tokens in memory) and the silent login, failed-login redirect           |

The theme follows the system light or dark preference and the toggle in the top bar
switches it; the choice is not stored. A `401` from `/greeting` signs the user out in the app
(FT-12).

#### Tests

Vitest with jsdom, Testing Library and MSW. `src/test/setup.ts` starts the MSW server with
unhandled requests set to error, so a test never reaches the network. Handlers for
`/config.json`, `/backend/v0/hello` and `/backend/v0/greeting` are in
`src/test/mocks/handlers.ts`. Render with `renderWithProviders()` from `src/test/utils.tsx` (option `route`, and `fullApp: true` for the real route tree).

### 5. Run the production build in Docker

Run both commands in `frontend/`. Build the image and tag it `hello-fe:latest`:

```bash
docker build -t hello-fe:latest .
```

Run that tag, then open http://localhost:5173 (stop it with `Ctrl+C`):

```bash
docker run --rm -p 5173:5173 \
  -v "$PWD/public/config.json:/usr/share/nginx/html/config.json:ro" hello-fe:latest
```

The image has no `config.json`; you mount one at run time. The container runs as a non-root
user and also works with a read-only root file system, where nginx writes only to `/tmp`:

```bash
docker run --rm -p 5173:5173 --read-only --tmpfs /tmp \
  -v "$PWD/public/config.json:/usr/share/nginx/html/config.json:ro" hello-fe:latest
```

Pitfall: if the host path of the mount does not exist, Docker creates a directory at the
mount point instead of failing. nginx then answers `/config.json` with `404` and the app
shows the "Configuration error" screen with the 404 hint. Check that `public/config.json`
exists (see step 2) and that the path is correct.

Or the published image: `ghcr.io/vietvuh/hello-software-testing/fe:latest` with the same
`docker run` options. To run frontend and backend together, use Docker Compose from the repo
root (EP-3, FT-6).

### 6. Try it

Today, open http://localhost:5173 after `pnpm dev`: the placeholder heading appears. The
rest works after the features named below.

1. Open http://localhost:5173: the welcome message from the backend appears (works after FT-4).
2. Click **Login**, sign in with an Auth0 test user: you return to `/` with "Hello <name>"
   (for a database user the name can be the e-mail address).
3. Click **Profile**: your name, email and picture (works after FT-11).
4. Open a new tab on http://localhost:5173: you are signed in again without clicking (silent
   login).
5. **Logout**, then open http://localhost:5173/#/profile: you are sent to the Login page
   (works after FT-10).

### Troubleshooting

| Symptom                                                                         | Likely cause and fix                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm: command not found`, or `corepack: command not found`                     | Node 26 has no bundled Corepack. Run `npm i -g corepack`, then `corepack enable`, under `nvm use 26`                                                                                                                          |
| `pnpm install` hangs with no output                                             | Corepack waits for a download prompt. `export COREPACK_ENABLE_DOWNLOAD_PROMPT=0` and rerun                                                                                                                                    |
| pnpm fails with a Corepack signature, key or cache error                        | Stale `~/.cache/node/corepack` entry. Use a fresh cache: `COREPACK_HOME=$(mktemp -d) pnpm install`, or delete that folder                                                                                                     |
| `pnpm install` only warns about the Node version, or fails with an engine error | Wrong Node. Run `nvm use` in `frontend/` (needs 26). On Node below 26 the install must fail; if it only warns, check that `pnpm-workspace.yaml` has `engineStrict: true` (pnpm 12 ignores `engine-strict` in `.npmrc`)        |
| `pnpm add` writes `^` ranges                                                    | `saveExact` is missing from `pnpm-workspace.yaml`; pnpm 12 ignores `save-exact` in `.npmrc`. Pins must stay exact                                                                                                             |
| `pnpm dev` exits with "Port 5173 is already in use"                             | `strictPort` is on. Stop the other process; Auth0 and CORS settings expect 5173                                                                                                                                               |
| "Configuration error" screen                                                    | `public/config.json` missing or invalid: the screen names the problem. Missing file under `pnpm dev` shows "is not valid JSON" (the dev server answers with `index.html`); run `cp public/config.json.tmp public/config.json` |
| "Configuration error" screen with a 404 hint in Docker                          | The host path of the `config.json` mount does not exist, so Docker created a directory there and nginx returns `404`. Create the file (`cp public/config.json.tmp public/config.json`), remove the stray directory, and rerun |
| Welcome message does not load (works after FT-4)                                | Backend not running, wrong `backendUrl`, or CORS not allowing `http://localhost:5173`                                                                                                                                         |
| Auth0 says "Callback URL mismatch"                                              | Add `http://localhost:5173` to the Auth0 application's allowed URLs                                                                                                                                                           |
| Silent login never works                                                        | Browser blocks third-party cookies; see FT-13 mitigations                                                                                                                                                                     |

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
