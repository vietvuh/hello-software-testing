# Frontend: tech stack

Source of truth for the frontend's technology choices. Decisions are in
[docs/requirements/decisions.md](../../docs/requirements/decisions.md).

## Stack

| Area | Choice | Why |
| --- | --- | --- |
| Runtime | Node.js 26 LTS, pinned in `.nvmrc` and `engines` (DEC-18) | Same locally, in CI and in the Docker build |
| Language | TypeScript, strict | Type safety |
| UI library | React 19 | Requirement (REQ-CON-02) |
| Build tool and dev server | Vite (dev server on port 3000) | Fast, simple, React + TS support |
| Components | MUI (Material UI) v7+ with a Material 3 theme | Mature React Material library; M3 roles, type scale and shapes via `createTheme` (REQ-NFR-04) |
| Routing | React Router, hash routes (`/`, `/#/login`, `/#/profile`) | DEC-03 |
| Authentication | `@auth0/auth0-react` (`cacheLocation: "memory"`, `useRefreshTokens: true`) | Auth Code + PKCE, silent login (FT-8, FT-13) |
| Data fetching | TanStack Query + a thin `fetch` wrapper | Caching, retries, loading and error states |
| Config validation | Zod | Fail clearly on a bad `config.json` |
| Package manager | pnpm, pinned with `packageManager` + Corepack; lockfile committed | Deterministic installs |
| Unit and component tests | Vitest + React Testing Library + user-event + jsdom | Shares Vite config; tests behaviour |
| API mocking | MSW | Mocks `/config.json` and backend calls in tests |
| Coverage | `@vitest/coverage-v8`, thresholds in CI | 80% lines/statements/functions, 70% branches to start |
| Lint | ESLint 9 flat config: typescript-eslint (strict, type-aware), react-hooks, react-refresh, jsx-a11y, import, prettier last | Bugs, hooks, accessibility, imports |
| Type gate | `tsc -b --noEmit` | Type errors fail the build |
| Format | Prettier (LF, 2 spaces, single quotes, width 100) + `.editorconfig` + root `.gitattributes` | REQ-CON-07 |
| Git hooks | Husky (`frontend/.husky`) + lint-staged | Lint and format staged files |
| Dependency hygiene | Dependabot for `frontend/`, Docker and Actions; `pnpm audit --prod` in CI | Keep current |
| Container | Multi-stage Docker: `node:26-alpine` build, `nginxinc/nginx-unprivileged:stable-alpine` runtime listening on **3000** | Small, non-root |
| CI | GitHub Actions: `frontend-pr`, `frontend-build` | REQ-DEL-08, 09 |
| Registry | `ghcr.io/vietvuh/hello-software-testing/fe` | REQ-DEL-02 |

## Runtime configuration (`/config.json`)

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "<tenant>.auth0.com",
      "clientId": "<auth0 spa client id>",
      "audience": "<auth0 api identifier>",
      "redirectUri": "http://localhost:3000/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

Default file `frontend/public/config.json` (local values, DEC-17), served at `/config.json`
with `Cache-Control: no-store`. At runtime Docker Compose bind-mounts, or a Kubernetes
ConfigMap mounts, an environment-specific file over
`/usr/share/nginx/html/config.json`; the image is never rebuilt for config. Public values only; the SPA is a public client with no secret.

## Scripts

| Script | Does |
| --- | --- |
| `pnpm dev` | Vite dev server on http://localhost:3000 |
| `pnpm build` | `tsc -b && vite build` to `dist/` |
| `pnpm preview` | Serve the build locally |
| `pnpm lint` / `pnpm lint:fix` | ESLint |
| `pnpm typecheck` | `tsc -b --noEmit` |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm test` / `pnpm test:ci` | Vitest watch / single run with coverage |

## CI pipeline

`frontend-pr` (pull requests to `main`, required check, always reports; real work only when
`frontend/**` changed): install (frozen lockfile) → format check → lint
(`--max-warnings=0`) → typecheck → test with coverage → build → upload coverage; optional
`docker build` without push. `frontend-build` (push to `main`, `frontend/**`): build and push
the image with commit SHA and `latest` tags (`docker/metadata-action`, OCI source label,
GHA cache).
