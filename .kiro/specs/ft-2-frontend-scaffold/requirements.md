# Requirements Document

## Introduction

This spec covers TK-11 (Confirm and pin the frontend tech stack) and TK-12 (Scaffold the
Vite + React + TypeScript app) of FT-2 Frontend application layout. It derives the
requirements from [design.md](design.md). The outcome is a `frontend/` project that
installs, type-checks, builds and serves on port 5173 with pinned versions, and a verified
local guide. Config loading, theme, routes, lint, tests and Docker are other FT-2 tasks.

## Glossary

- **Frontend_Project**: the application in the `frontend/` folder.
- **Package_Manifest**: `frontend/package.json`.
- **Lockfile**: `frontend/pnpm-lock.yaml`.
- **Tech_Stack_Doc**: `frontend/design/tech.md`.
- **Steering_Tech_Doc**: `.kiro/steering/tech.md`.
- **Frontend_README**: `frontend/README.md`.
- **Dev_Server**: the Vite development server started by `pnpm dev`.
- **Build**: the command `pnpm build`.
- **Type_Check**: the command `pnpm typecheck`.
- **Stub_Script**: a script in the Package_Manifest whose tool is installed by a later task (`lint`, `lint:fix`, `format`, `format:check`, `test`, `test:ci`).
- **Exact_Version**: a version string without range operators such as `^` or `~`.

## Requirements

### Requirement 1: Pinned versions

**User Story:** As a developer, I want every frontend tool pinned to an exact version, so that installs are the same locally, in CI and in Docker.

#### Acceptance Criteria

1. THE Tech_Stack_Doc SHALL list an Exact_Version for every tool and library in its Stack table.
2. THE Package_Manifest SHALL declare every dependency and devDependency with an Exact_Version.
3. THE Package_Manifest SHALL declare `packageManager` with an exact pnpm version.
4. THE Frontend_Project SHALL contain a `.nvmrc` file whose content is `26`.
5. THE Frontend_Project SHALL contain a `.npmrc` file with `save-exact=true`.

### Requirement 2: Consistent stack documents

**User Story:** As a maintainer, I want the stack documents to agree, so that students do not find two versions of the truth.

#### Acceptance Criteria

1. THE Tech_Stack_Doc SHALL name, for each pinned tool, the task that installs it.
2. THE Steering_Tech_Doc SHALL NOT name a frontend version that differs from the Tech_Stack_Doc.
3. WHEN the Tech_Stack_Doc changes a version, THE Steering_Tech_Doc SHALL be updated in the same change.

### Requirement 3: Node version enforcement

**User Story:** As a developer, I want install to fail on the wrong Node version, so that version problems show up immediately.

#### Acceptance Criteria

1. THE Package_Manifest SHALL declare `engines.node` as `>=26`.
2. THE Frontend_Project SHALL contain a `.npmrc` file with `engine-strict=true`.
3. IF the active Node version is lower than 26, THEN `pnpm install` SHALL fail with an engine error.

### Requirement 4: Reproducible install

**User Story:** As a developer, I want a committed lockfile, so that a clean clone installs the same packages.

#### Acceptance Criteria

1. THE Frontend_Project SHALL contain a committed Lockfile.
2. WHEN `pnpm install --frozen-lockfile` runs on a clean clone, THE Frontend_Project SHALL install without changing the Lockfile.

### Requirement 5: Production build

**User Story:** As a developer, I want a production build, so that I know the scaffold compiles.

#### Acceptance Criteria

1. WHEN the Build runs, THE Frontend_Project SHALL run `tsc -b` and then `vite build`.
2. WHEN the Build succeeds, THE Frontend_Project SHALL produce `dist/index.html`.
3. WHEN the Build succeeds, THE Frontend_Project SHALL produce JavaScript assets with content-hashed file names under `dist/assets/`.
4. IF `tsc -b` reports an error, THEN THE Build SHALL exit with a non-zero code and produce no `dist/` output.

### Requirement 6: Strict type checking

**User Story:** As a developer, I want strict TypeScript, so that type errors fail early.

#### Acceptance Criteria

1. THE Frontend_Project SHALL enable `strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters` and `verbatimModuleSyntax` in `tsconfig.app.json`.
2. THE Frontend_Project SHALL provide `tsconfig.json`, `tsconfig.app.json` and `tsconfig.node.json`.
3. IF source code contains an unused local variable, THEN the Type_Check SHALL exit with a non-zero code.
4. WHEN the scaffold is unmodified, THE Type_Check SHALL exit with code 0.

### Requirement 7: Dev server on port 5173

**User Story:** As a developer, I want the dev server on port 5173, so that Auth0 callback and CORS settings use one origin.

#### Acceptance Criteria

1. WHEN `pnpm dev` runs, THE Dev_Server SHALL serve the app on `http://localhost:5173`.
2. WHEN a browser requests `/` from the Dev_Server, THE Dev_Server SHALL return HTML containing an element with id `root`.
3. IF port 5173 is already in use, THEN THE Dev_Server SHALL exit with an error instead of using another port.
4. WHEN `pnpm preview` runs, THE Frontend_Project SHALL serve the build on port 5173.

### Requirement 8: Folder skeleton and path alias

**User Story:** As a developer, I want the agreed folder skeleton and path alias, so that later tasks put code in the right place.

#### Acceptance Criteria

1. THE Frontend_Project SHALL contain the folders `src/app`, `src/config`, `src/auth`, `src/theme`, `src/api`, `src/layouts`, `src/components`, `src/features`, `src/pages`, `src/hooks`, `src/utils`, `src/types`, `src/assets` and `src/test`.
2. THE Frontend_Project SHALL contain `src/main.tsx` and `src/app/App.tsx`.
3. WHEN source code imports a module with the prefix `@/`, THE Type_Check and THE Dev_Server SHALL resolve it to the `src/` folder.
4. THE Frontend_Project SHALL contain `public/favicon.svg` and `index.html`.

### Requirement 9: Script contract

**User Story:** As a developer, I want the script names fixed from the start, so that docs and CI can rely on them.

#### Acceptance Criteria

1. THE Package_Manifest SHALL define the scripts `dev`, `build`, `preview`, `lint`, `lint:fix`, `typecheck`, `format`, `format:check`, `test` and `test:ci`.
2. WHEN a Stub_Script runs, THE Frontend_Project SHALL print the name of the task that provides its tool.
3. WHEN a Stub_Script runs, THE Frontend_Project SHALL exit with code 1.

### Requirement 10: Working local guide

**User Story:** As a new contributor, I want a local guide that works, so that I can run the app on the first try.

#### Acceptance Criteria

1. WHEN a developer follows the install, develop and check steps of the Frontend_README on a clean clone with the listed prerequisites, THE Frontend_README steps SHALL succeed and the app SHALL open on `http://localhost:5173`.
2. IF a Frontend_README step differs from the real behaviour, THEN the step SHALL be corrected in the same change.
3. THE Frontend_README SHALL mark each step that depends on a later task with the task that makes it work.
4. THE Frontend_README SHALL state the scaffold status instead of "design only".
