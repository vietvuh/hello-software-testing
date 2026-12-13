# Frontend: tech stack

Source of truth for the frontend's technology choices. Decisions are in
[docs/requirements/decisions.md](../../docs/requirements/decisions.md).

## Stack

| Area                      | Choice                                                                                                                    | Why                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Runtime                   | Node.js 26 LTS, pinned in `.nvmrc` and `engines` (DEC-18)                                                                 | Same locally, in CI and in the Docker build                                                   |
| Language                  | TypeScript, strict                                                                                                        | Type safety                                                                                   |
| UI library                | React 19                                                                                                                  | Requirement (REQ-CON-02)                                                                      |
| Build tool and dev server | Vite (dev server on port 5173)                                                                                            | Fast, simple, React + TS support                                                              |
| Components                | MUI (Material UI) 9 with a Material 3 theme, Roboto bundled via `@fontsource/roboto`                                      | Mature React Material library; M3 roles, type scale and shapes via `createTheme` (REQ-NFR-04) |
| Routing                   | React Router, hash routes (`/`, `/#/login`, `/#/profile`)                                                                 | DEC-03                                                                                        |
| Authentication            | `@auth0/auth0-react` (`cacheLocation: "memory"`, `useRefreshTokens: true`)                                                | Auth Code + PKCE, silent login (FT-8, FT-13)                                                  |
| Data fetching             | TanStack Query + a thin `fetch` wrapper (`src/api/`)                                                                      | Caching, retries, loading and error states                                                    |
| Config validation         | Zod                                                                                                                       | Fail clearly on a bad `config.json`                                                           |
| Package manager           | pnpm, pinned with `packageManager` + Corepack; lockfile committed                                                         | Deterministic installs                                                                        |
| Unit and component tests  | Vitest + React Testing Library + user-event + jsdom                                                                       | Shares Vite config; tests behaviour                                                           |
| API mocking               | MSW                                                                                                                       | Mocks `/config.json` and backend calls in tests                                               |
| Coverage                  | `@vitest/coverage-v8`, thresholds in CI                                                                                   | 80% lines/statements/functions, 70% branches to start                                         |
| Lint                      | ESLint 9 flat config: typescript-eslint (strict, type-aware), react-hooks, react-refresh, jsx-a11y, import, prettier last | Bugs, hooks, accessibility, imports                                                           |
| Type gate                 | `tsc -b --noEmit`                                                                                                         | Type errors fail the build                                                                    |
| Format                    | Prettier (LF, 2 spaces, single quotes, width 100) + `.editorconfig` + root `.gitattributes`                               | REQ-CON-07                                                                                    |
| Git hooks                 | Husky (`frontend/.husky`) + lint-staged                                                                                   | Lint and format staged files                                                                  |
| Dependency hygiene        | Dependabot for `frontend/`, Docker and Actions; `pnpm audit --prod` in CI                                                 | Keep current                                                                                  |
| Container                 | Multi-stage Docker: `node:26-alpine` build, `nginxinc/nginx-unprivileged:stable-alpine` runtime listening on **5173**; runs as user 101 (non-root), works with a read-only root filesystem and a writable `/tmp`; CSP without `connect-src` | Small, non-root, no root-writable paths |
| CI                        | GitHub Actions: `frontend-pr`, `frontend-build`                                                                           | REQ-DEL-08, 09                                                                                |
| Registry                  | `ghcr.io/vietvuh/hello-software-testing/fe`                                                                               | REQ-DEL-02                                                                                    |

## Pinned versions

Looked up with `npm view <pkg> version` (Node from the
[nodejs.org release index](https://nodejs.org/dist/index.json)) on 2026-12-12. Each
installing task adds the package with `pnpm add --save-exact` and uses the version below.
When a version here changes, update `.kiro/steering/tech.md` in the same change.

| Tool                        | Package                                  | Exact version       | Installed by |
| --------------------------- | ---------------------------------------- | ------------------- | ------------ |
| Node.js 26 LTS (Lithium)    | `.nvmrc` = `26`, `engines.node` = `>=26` | 26.15.0             | TK-12        |
| pnpm                        | `packageManager` (Corepack)              | 12.29.0             | TK-12        |
| React                       | `react`                                  | 19.3.1              | TK-12        |
| React DOM                   | `react-dom`                              | 19.3.1              | TK-12        |
| TypeScript                  | `typescript`                             | 6.0.3 (see note 1)  | TK-12        |
| Types for React             | `@types/react`                           | 19.3.3              | TK-12        |
| Types for React DOM         | `@types/react-dom`                       | 19.3.0              | TK-12        |
| Types for Node              | `@types/node`                            | 26.6.12             | TK-12        |
| Vite                        | `vite`                                   | 8.4.2               | TK-12        |
| Vite React plugin           | `@vitejs/plugin-react`                   | 6.3.1               | TK-12        |
| ESLint                      | `eslint`                                 | 9.39.5 (see note 2) | TK-13        |
| ESLint JS config            | `@eslint/js`                             | 9.39.5              | TK-13        |
| Global variables            | `globals`                                | 17.15.0             | TK-13        |
| typescript-eslint           | `typescript-eslint`                      | 8.75.0              | TK-13        |
| ESLint plugin react-hooks   | `eslint-plugin-react-hooks`              | 7.1.1               | TK-13        |
| ESLint plugin react-refresh | `eslint-plugin-react-refresh`            | 0.5.8               | TK-13        |
| ESLint plugin jsx-a11y      | `eslint-plugin-jsx-a11y`                 | 6.10.2              | TK-13        |
| ESLint plugin import        | `eslint-plugin-import`                   | 2.32.0              | TK-13        |
| ESLint config prettier      | `eslint-config-prettier`                 | 10.2.0              | TK-13        |
| Prettier                    | `prettier`                               | 3.10.2              | TK-13        |
| Husky                       | `husky`                                  | 9.1.7               | TK-13        |
| lint-staged                 | `lint-staged`                            | 17.7.0              | TK-13        |
| Vitest                      | `vitest`                                 | 5.1.2               | TK-14        |
| Coverage                    | `@vitest/coverage-v8`                    | 5.1.2               | TK-14        |
| React Testing Library       | `@testing-library/react`                 | 16.3.3              | TK-14        |
| user-event                  | `@testing-library/user-event`            | 14.6.15             | TK-14        |
| jest-dom matchers           | `@testing-library/jest-dom`              | 8.0.0               | TK-14        |
| jsdom                       | `jsdom`                                  | 31.2.0              | TK-14        |
| MSW                         | `msw`                                    | 3.0.10              | TK-14        |
| Zod                         | `zod`                                    | 4.6.7               | TK-15        |
| MUI                         | `@mui/material`                          | 9.6.0               | TK-16        |
| MUI icons                   | `@mui/icons-material`                    | 9.6.0               | TK-16        |
| Emotion                     | `@emotion/react`                         | 11.14.0             | TK-16        |
| Emotion                     | `@emotion/styled`                        | 11.14.1             | TK-16        |
| Roboto font (self-hosted)   | `@fontsource/roboto`                     | 5.3.1 (see note 4)  | TK-16        |
| React Router (hash routes)  | `react-router`                           | 8.5.4 (see note 3)  | TK-17        |
| Auth0 SDK                   | `@auth0/auth0-react`                     | 2.31.0                | FT-8         |
| TanStack Query              | `@tanstack/react-query`                  | 5.108.7             | TK-18        |

Tools without an npm package: Git hooks, format rules and `.editorconfig` use the packages
above. Dependabot, `pnpm audit` (part of pnpm) and the GitHub Actions workflows have no
separate version. The Docker image tags are `node:26-alpine` (build stage) and
`nginxinc/nginx-unprivileged:stable-alpine` (runtime stage); Dependabot tracks them.

Notes:

1. `typescript` 7.0.2 is the latest release, but `typescript-eslint` 8.75.0 supports only
   TypeScript `>=4.8.4 <6.1.0`, so the pin is the latest 6.x. Move to 7 when
   typescript-eslint supports it.
2. `eslint` 10.17.0 is the latest release, but `eslint-plugin-import` 2.32.0 and
   `eslint-plugin-jsx-a11y` 6.10.2 declare peer support only up to ESLint 9. The pin is the
   latest 9.x (9.39.5), matching "ESLint 9" in the Stack table.
3. React Router 8 ships `createHashRouter` in the `react-router` package; `react-router-dom`
   is not used. `RouterProvider` is imported from `react-router/dom`.
4. Roboto is self-hosted: `src/theme/fonts.ts` imports the 300, 400, 500 and 700 weights
   from `@fontsource/roboto`, and Vite bundles the files. No request goes to a Google Fonts
   host.
5. `@auth0/auth0-react` brings `browser-tabs-lock`, whose install script only prints a message.
   `pnpm-workspace.yaml` sets it to not run (`allowBuilds`).

## Runtime configuration (`/config.json`)

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "<tenant>.auth0.com",
      "clientId": "<auth0 spa client id>",
      "audience": "<auth0 api identifier>",
      "redirectUri": "http://localhost:5173/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

Template `frontend/public/config.json.tmp` (committed, placeholders only). Local file `frontend/public/config.json` (git-ignored, created with `cp public/config.json.tmp public/config.json`, DEC-17), served at `/config.json`
with `Cache-Control: no-store`. At runtime Docker Compose bind-mounts, or a Kubernetes
ConfigMap mounts, an environment-specific file over
`/usr/share/nginx/html/config.json`; the image is never rebuilt for config. Public values only; the SPA is a public client with no secret.
`public/config.json` is excluded from the Docker build context (`.dockerignore`), and the build stage also deletes `config.json` and `config.json.tmp` from `dist/`. The image therefore has no `config.json`. When no file is mounted, the container still starts and `/config.json` returns a real `404`, so the app shows the "Configuration error" screen with the 404 hint. A bind mount of a missing host path makes Docker create a directory at the mount point; nginx also answers `404` for that (`if (-d $request_filename)`). For a read-only root filesystem, run with a writable `/tmp` (`--read-only --tmpfs /tmp`). Routing and header details are in `design.md`, "Container image". The file is validated with Zod at start-up; on failure the app shows a "Configuration error" screen. The Vite dev server answers a missing `/config.json` with `index.html` (200), which the loader reports as invalid JSON; the 404 hint appears only where the server returns a real 404.

## Scripts

| Script                              | Does                                     |
| ----------------------------------- | ---------------------------------------- |
| `pnpm dev`                          | Vite dev server on http://localhost:5173 |
| `pnpm build`                        | `tsc -b && vite build` to `dist/`        |
| `pnpm preview`                      | Serve the build locally                  |
| `pnpm lint` / `pnpm lint:fix`       | ESLint                                   |
| `pnpm typecheck`                    | `tsc -b --noEmit`                        |
| `pnpm format` / `pnpm format:check` | Prettier                                 |
| `pnpm test` / `pnpm test:ci`        | Vitest watch / single run with coverage  |
| `pnpm check:pins`                   | Fail on non-exact or mismatched versions |

Verified in TK-12: `tsc -b --noEmit` works unchanged with TypeScript 6.0.3 (the projects use
`noEmit`, not `composite`), so the `typecheck` command above is final. pnpm 12 ignores
`engine-strict` and `save-exact` in `.npmrc`, so `frontend/pnpm-workspace.yaml` sets
`engineStrict: true` and `saveExact: true`; without it `pnpm install` on Node 22 only warns.

## CI pipeline

`frontend-pr` (pull requests to `main`, required check, always reports; real work only when
`frontend/**` changed): install (frozen lockfile) → format check → lint
(`--max-warnings=0`) → typecheck → test with coverage → build → upload coverage; optional
`docker build` without push. `frontend-build` (push to `main`, `frontend/**`): build and push
the image with commit SHA and `latest` tags (`docker/metadata-action`, OCI source label,
GHA cache).
