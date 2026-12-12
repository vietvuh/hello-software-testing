# TK-12 Scaffold the Vite + React + TypeScript app

| Field | Value |
| --- | --- |
| Issue | [#33](https://github.com/vietvuh/hello-software-testing/issues/33) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-02 |
| Depends on | TK-11 |
| Estimate | M |

## Description

Create the project in `frontend/` following
[frontend/design/design.md](../../../../frontend/design/design.md):

- Vite + React 19 + TypeScript strict (`tsconfig.json`, `tsconfig.app.json` with
  `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`,
  `verbatimModuleSyntax`; `tsconfig.node.json`).
- pnpm via Corepack (`packageManager`), `.nvmrc` = 26, `engines.node >= 26`,
  `.npmrc` with `engine-strict=true`, lockfile committed.
- Vite dev server on **port 5173**, path alias `@/` → `src/`.
- Folder skeleton: `src/{app,config,auth,theme,api,layouts,components,features,pages,hooks,utils,types,assets,test}`.
- Scripts: `dev`, `build`, `preview`, `lint`, `lint:fix`, `typecheck`, `format`,
  `format:check`, `test`, `test:ci`.

## Acceptance criteria

```gherkin
Scenario: Dev server
  When I run "pnpm install" and "pnpm dev" in frontend/
  Then the app is served on http://localhost:5173

Scenario: Production build
  When I run "pnpm build"
  Then tsc and vite build succeed and dist/ contains index.html and hashed assets

Scenario: Wrong Node version fails fast
  Given Node 22 is active
  When I run "pnpm install"
  Then it fails with an engine error

Scenario: Frozen lockfile
  When I run "pnpm install --frozen-lockfile" on a clean clone
  Then it succeeds without changing pnpm-lock.yaml
```
