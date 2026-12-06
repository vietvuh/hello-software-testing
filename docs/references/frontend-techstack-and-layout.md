# Frontend Techstack and Project Layout

> Original design input for FT-2. The maintained version is in
> [frontend/design/](../../frontend/design/) (`product.md`, `tech.md`, `design.md`), which
> also applies later decisions (Auth0 instead of GitHub, ports, workflow names).

Scope: the `frontend/` folder of the **hello-software-testing** repository.

Requirements covered:

- Frontend techstack definition in detail
- Project structure with ReactJS and Material UI (Material 3 design, https://m3.material.io/get-started)
- Runtime loading of `config.json` (Backend URL and GitHub configuration)
- CI on pull requests to `main`, only when `frontend/**` changes
- On merge to `main`, build a Docker image and push it to GitHub Packages as `hello-software-testing/fe`

---

## 1. Techstack summary

| Area | Choice | Why |
|---|---|---|
| Runtime | **Node.js 24 LTS** (pinned in `.nvmrc`) | Current Active LTS, used locally, in CI and in the Docker build stage |
| Language | **TypeScript** (strict mode) | Type safety, better refactoring and editor support |
| UI library | **React 19** | Requirement |
| Build tool / dev server | **Vite** | Fast dev server, simple config, first-class TS/React support |
| Component library | **MUI (Material UI) v7+** with a Material 3 theme | Mature React implementation of Material Design; M3 color roles, typography and shape applied through `createTheme` |
| Routing | **React Router** | Standard client-side routing |
| Server state / data fetching | **TanStack Query** + a thin `fetch` wrapper | Caching, retries, loading/error states |
| Package management | **pnpm** (version pinned via `packageManager` + Corepack) | Fast, strict dependency resolution, deterministic lockfile |
| Unit / component testing | **Vitest** + **React Testing Library** + `@testing-library/user-event` + **jsdom** | Shares Vite config, Jest-compatible API, tests behaviour rather than implementation |
| API mocking | **MSW** (Mock Service Worker) | Mocks backend calls and the `config.json` fetch in tests |
| Coverage | `@vitest/coverage-v8` | Thresholds enforced in CI |
| Linting | **ESLint 9** (flat config) + `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eslint-plugin-jsx-a11y`, `eslint-plugin-import` | Catches bugs, hook misuse, accessibility issues, import problems |
| Static analysis | `tsc --noEmit` (strict) as type gate; optional **CodeQL** / **SonarCloud** | Type errors fail the build; deeper security/quality scanning |
| Formatting | **Prettier** + `eslint-config-prettier` | One formatter, no ESLint/Prettier conflicts |
| EoL / indentation | `.editorconfig` + `.gitattributes` + Prettier settings | Enforces Unix LF line endings and 2-space indent |
| Git hooks | **Husky** + **lint-staged** | Lint and format staged files before each commit |
| Container | Multi-stage **Docker**: Node build stage, **nginx** (unprivileged, alpine) runtime | Small static image, `config.json` supplied at runtime |
| CI/CD | **GitHub Actions** | PR checks + image publish to `ghcr.io` |

---

## 2. Techstack details

### 2.1 Package management: pnpm

- `package.json` pins the tool: `"packageManager": "pnpm@<version>"`. Developers run `corepack enable` once; Corepack then uses exactly that version.
- `.nvmrc` pins Node (`24`). `package.json` also declares `"engines": { "node": ">=24" }`.
- `pnpm-lock.yaml` is committed. CI always installs with `pnpm install --frozen-lockfile`, so a lockfile out of sync with `package.json` fails the build.
- `.npmrc` contains `engine-strict=true` so a wrong Node version fails fast.

Standard scripts:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "typecheck": "tsc -b --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest",
    "test:ci": "vitest run --coverage",
    "prepare": "cd .. && husky frontend/.husky"
  }
}
```

> `prepare` points Husky at `frontend/.husky` because the Git root is the repository root, not `frontend/`.

### 2.2 Unit testing: Vitest + React Testing Library + MSW

- **Vitest** runs with `environment: 'jsdom'` and `globals: true`, configured in `vitest.config.ts` (merged with `vite.config.ts`).
- **React Testing Library** + `@testing-library/jest-dom` matchers + `user-event` for realistic interactions.
- **MSW** handlers in `src/test/mocks/` mock `GET /config.json` and backend endpoints. The server is started in `src/test/setup.ts`.
- A `renderWithProviders()` helper in `src/test/utils.tsx` wraps components with `ThemeProvider`, `ConfigProvider`, `QueryClientProvider` and the router.
- Test files sit next to the code: `Component.tsx` + `Component.test.tsx`.
- **Coverage** via `@vitest/coverage-v8`, reporters `text`, `lcov` and `json-summary`. Starting threshold: 80% lines/statements/functions, 70% branches (raise over time).

### 2.3 Code lint and static analysis

- **ESLint 9 flat config** in `eslint.config.js`:
  - `@eslint/js` recommended
  - `typescript-eslint` `strictTypeChecked` + `stylisticTypeChecked` (type-aware)
  - `eslint-plugin-react-hooks` (rules of hooks, exhaustive deps)
  - `eslint-plugin-react-refresh` (safe Fast Refresh exports)
  - `eslint-plugin-jsx-a11y` (accessibility)
  - `eslint-plugin-import` (import order, no cycles, no unresolved)
  - `eslint-config-prettier` **last**, to turn off all formatting rules
- CI runs `eslint . --max-warnings=0`, so warnings also fail the PR.
- **TypeScript** `tsconfig.app.json` with `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"noFallthroughCasesInSwitch": true`, `"verbatimModuleSyntax": true`.
- **Optional deeper analysis:** GitHub **CodeQL** (`javascript-typescript`) and/or **SonarCloud** fed with the `lcov` coverage report.
- **Dependency hygiene:** Dependabot (or Renovate) for `frontend/` npm packages, Docker base images and GitHub Actions; `pnpm audit --prod` in CI.

### 2.4 Code format: Unix-style EoL and 2-space indent

Four layers, so the rule holds in every editor, OS and pipeline.

**`frontend/.prettierrc.json`**

```json
{
  "endOfLine": "lf",
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}
```

**`frontend/.editorconfig`** (also honoured by IntelliJ/WebStorm and VS Code with the EditorConfig extension)

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

**`.gitattributes`** (repository root, so Windows checkouts stay LF)

```gitattributes
* text=auto eol=lf
*.png binary
*.jpg binary
*.ico binary
*.woff2 binary
```

**Enforcement**

- `lint-staged` runs `eslint --fix` and `prettier --write` on staged files at pre-commit.
- CI runs `prettier --check .`, so a CRLF line ending or tab indent fails the PR even if hooks were skipped.

---

## 3. Material UI with Material 3

- Packages: `@mui/material`, `@emotion/react`, `@emotion/styled`, `@mui/icons-material`, `@fontsource/roboto` (or Roboto Flex).
- `src/theme/` holds the M3 design tokens and maps them onto MUI:
  - `tokens.ts`: M3 color roles (primary, on-primary, primary-container, secondary, tertiary, error, surface, surface-container-*, outline) for light and dark, generated from a seed color with the Material Theme Builder.
  - `theme.ts`: `createTheme({ colorSchemes: { light, dark }, cssVariables: true, typography, shape })` mapping M3 roles to MUI palette keys, M3 type scale (display/headline/title/body/label) to MUI typography variants, and M3 corner radii to `shape`.
  - `components.ts`: component overrides to match M3 shapes (fully rounded buttons, filled/tonal/outlined variants, elevated cards, navigation rail/drawer).
- `CssBaseline` + `ThemeProvider` are applied once in `src/app/providers.tsx`. Light/dark follows the system preference with a user toggle.

---

## 4. Runtime configuration: `config.json`

The same Docker image is promoted across environments, so the Backend URL and GitHub settings are **not** baked in at build time. The app fetches `/config.json` at startup.

**Shape (`public/config.json`, local development defaults):**

```json
{
  "backendUrl": "http://localhost:8080",
  "github": {
    "clientId": "your-github-oauth-client-id",
    "owner": "your-org",
    "repo": "hello-software-testing",
    "apiUrl": "https://api.github.com"
  }
}
```

**Loading flow:**

1. `src/main.tsx` calls `loadConfig()` from `src/config/loadConfig.ts` **before** rendering.
2. `loadConfig()` does `fetch('/config.json', { cache: 'no-store' })` and validates the result with a **Zod** schema (`src/config/schema.ts`). An invalid or missing file renders a clear error screen instead of a broken app.
3. The validated config is provided through `ConfigProvider` / `useConfig()` (`src/config/ConfigContext.tsx`).
4. `src/api/client.ts` reads `backendUrl` from config to build request URLs. GitHub features read `config.github`.

**In Docker:** the image ships a default `config.json`; each environment overrides it by mounting a file at `/usr/share/nginx/html/config.json` (Docker volume, Kubernetes ConfigMap) or by generating it from environment variables in an entrypoint script. nginx serves it with `Cache-Control: no-store`.

> Only public values go in `config.json`, since it is readable by any browser. No secrets (client secrets, tokens).

---

## 5. Project layout

```text
hello-software-testing/
├── .gitattributes                  # LF line endings for the whole repo
├── .github/
│   ├── dependabot.yml              # npm (frontend/), docker, github-actions updates
│   └── workflows/
│       ├── frontend-ci.yml         # PR to main, paths: frontend/**
│       └── frontend-release.yml    # push to main, paths: frontend/** -> build & push image
└── frontend/
    ├── .husky/
    │   └── pre-commit              # runs lint-staged
    ├── .editorconfig               # LF, 2 spaces, UTF-8
    ├── .nvmrc                      # Node 24
    ├── .npmrc                      # engine-strict=true
    ├── .prettierrc.json            # endOfLine lf, tabWidth 2
    ├── .prettierignore             # dist, coverage, pnpm-lock.yaml
    ├── .dockerignore               # node_modules, dist, coverage, .git
    ├── Dockerfile                  # multi-stage: node build -> nginx runtime
    ├── docker/
    │   ├── nginx.conf              # SPA fallback, gzip, cache headers, no-store for config.json
    │   └── docker-entrypoint.sh    # optional: render config.json from env vars
    ├── eslint.config.js            # ESLint 9 flat config
    ├── index.html                  # Vite entry HTML
    ├── package.json                # scripts, packageManager, engines, lint-staged
    ├── pnpm-lock.yaml
    ├── tsconfig.json               # project references
    ├── tsconfig.app.json           # strict settings for src/
    ├── tsconfig.node.json          # settings for vite/vitest config files
    ├── vite.config.ts              # React plugin, path alias @ -> src
    ├── vitest.config.ts            # jsdom, setup file, coverage thresholds
    ├── README.md                   # how to run, test, build
    ├── public/
    │   ├── config.json             # local dev runtime config (overridden in Docker)
    │   └── favicon.svg
    └── src/
        ├── main.tsx                # loadConfig() then render <App />
        ├── vite-env.d.ts
        ├── app/
        │   ├── App.tsx             # root component
        │   ├── providers.tsx       # Theme, Config, QueryClient, Router providers
        │   └── router.tsx          # route definitions (lazy-loaded pages)
        ├── config/
        │   ├── schema.ts           # Zod schema + AppConfig type
        │   ├── loadConfig.ts       # fetch + validate /config.json
        │   ├── ConfigContext.tsx   # ConfigProvider + useConfig()
        │   └── loadConfig.test.ts
        ├── theme/
        │   ├── tokens.ts           # M3 color roles (light/dark), type scale, shape
        │   ├── theme.ts            # createTheme() mapping M3 tokens -> MUI
        │   └── components.ts       # MUI component overrides for M3 look
        ├── api/
        │   ├── client.ts           # fetch wrapper using config.backendUrl
        │   ├── github.ts           # GitHub API calls using config.github
        │   └── queryClient.ts      # TanStack Query client
        ├── layouts/
        │   └── AppLayout/
        │       ├── AppLayout.tsx   # top app bar + navigation drawer/rail + <Outlet/>
        │       └── AppLayout.test.tsx
        ├── components/             # shared, reusable UI (no business logic)
        │   └── ErrorBoundary/
        ├── features/               # one folder per business feature
        │   └── <feature>/
        │       ├── components/
        │       ├── hooks/
        │       ├── api.ts
        │       ├── types.ts
        │       └── index.ts        # public API of the feature
        ├── pages/                  # route-level components
        │   ├── HomePage.tsx
        │   └── NotFoundPage.tsx
        ├── hooks/                  # shared hooks
        ├── utils/                  # pure helpers
        ├── types/                  # shared types
        ├── assets/                 # images, icons bundled by Vite
        └── test/
            ├── setup.ts            # jest-dom matchers, MSW server lifecycle
            ├── utils.tsx           # renderWithProviders()
            └── mocks/
                ├── handlers.ts     # MSW handlers (config.json, backend)
                └── server.ts       # setupServer(...handlers)
```

**Conventions**

- Path alias `@/` maps to `src/` (in `tsconfig.app.json` and `vite.config.ts`).
- `features/*` import from `components/`, `hooks/`, `utils/`, `api/`, never from another feature's internals (only its `index.ts`).
- Components are PascalCase folders/files; hooks start with `use`; tests sit next to the code as `*.test.ts(x)`.

---

## 6. CI: pull requests to `main` (frontend only)

`.github/workflows/frontend-ci.yml`

- **Trigger:** `pull_request` on branch `main` with `paths: ['frontend/**', '.github/workflows/frontend-ci.yml']`.
- **Defaults:** `working-directory: frontend`.
- **Concurrency:** one run per PR, cancel in-progress runs on new pushes.
- **Steps:**
  1. `actions/checkout`
  2. `pnpm/action-setup` (reads `packageManager`)
  3. `actions/setup-node` with `node-version-file: frontend/.nvmrc` and `cache: pnpm`
  4. `pnpm install --frozen-lockfile`
  5. `pnpm format:check` (LF + 2 spaces)
  6. `pnpm lint --max-warnings=0`
  7. `pnpm typecheck`
  8. `pnpm test:ci` (coverage thresholds enforced)
  9. `pnpm build`
  10. Upload coverage report as an artifact (optional: SonarCloud / CodeQL)
  11. Optional: `docker build` without push, to catch Dockerfile breakage before merge
- **Branch protection:** make this workflow a required status check on `main`.

> Tip: if the check is required but the PR touches no frontend files, the path filter skips the workflow and the PR stays blocked. Either use a `dorny/paths-filter` job that always runs and skips steps, or only mark it required via a ruleset that tolerates skipped checks.

---

## 7. CD: build and push the Docker image on merge

`.github/workflows/frontend-release.yml`

- **Trigger:** `push` to `main` with `paths: ['frontend/**', '.github/workflows/frontend-release.yml']`.
- **Permissions:** `contents: read`, `packages: write` (uses the built-in `GITHUB_TOKEN`, no extra secret).
- **Image name:** `ghcr.io/<owner>/hello-software-testing/fe` (owner lowercased).
- **Tags** via `docker/metadata-action`: `latest`, `sha-<short>`, and the semver tag when a release tag is pushed.
- **Steps:**
  1. `actions/checkout`
  2. `docker/setup-qemu-action` + `docker/setup-buildx-action` (multi-arch `linux/amd64,linux/arm64` optional)
  3. `docker/login-action` to `ghcr.io` with `${{ github.actor }}` / `${{ secrets.GITHUB_TOKEN }}`
  4. `docker/metadata-action` for tags and OCI labels (`org.opencontainers.image.source` links the package to the repo)
  5. `docker/build-push-action` with `context: frontend`, `push: true`, GitHub Actions cache (`cache-from/to: type=gha`)
  6. Optional: generate SBOM/provenance and scan the image (Trivy)

**Dockerfile outline (`frontend/Dockerfile`):**

```dockerfile
# ---- build stage ----
FROM node:24-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# ---- runtime stage ----
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
# config.json is overridden at runtime by mounting a file at
# /usr/share/nginx/html/config.json
```

`docker/nginx.conf` essentials: `try_files $uri /index.html;` for SPA routing, long cache for hashed `/assets/*`, `Cache-Control: no-store` for `index.html` and `config.json`, gzip on, basic security headers.

---

## 8. Developer workflow

```bash
cd frontend
corepack enable          # once
nvm use                  # Node from .nvmrc
pnpm install
pnpm dev                 # http://localhost:5173, reads public/config.json
pnpm test                # watch mode
pnpm lint && pnpm typecheck && pnpm format:check
pnpm build && pnpm preview
docker build -t fe:local . && \
  docker run -p 8080:8080 -v "$PWD/public/config.json:/usr/share/nginx/html/config.json:ro" fe:local
```

Recommended editor setup: ESLint, Prettier and EditorConfig extensions, with "format on save" using Prettier.

> Versions: pin exact versions of every tool when the project is scaffolded and let Dependabot/Renovate keep them current.
