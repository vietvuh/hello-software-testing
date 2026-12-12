# Implementation Plan

- [x] 1. TK-11: Confirm and pin the frontend tech stack
  - [x] 1.1 Look up exact versions and write the pinned version table
    - Run `npm view <pkg> version` for every tool in the Stack table of `frontend/design/tech.md` and for the latest Node 26 LTS and pnpm release
    - Add a "Pinned versions" section to `frontend/design/tech.md` with the exact version and the installing task (TK-12 to TK-18) for each tool
    - _Requirements: 1.1, 2.1_
  - [x] 1.2 Align `.kiro/steering/tech.md` with the version table
    - Update the Frontend row and any version it names so it does not contradict `frontend/design/tech.md`
    - _Requirements: 2.2, 2.3_

- [x] 2. TK-12: Scaffold the Vite + React + TypeScript app
  - [x] 2.1 Create the project configuration files
    - Add `frontend/.nvmrc` (`26`) and `frontend/.npmrc` (`engine-strict=true`, `save-exact=true`)
    - Add `frontend/package.json` with `name`, `private`, `type: module`, `packageManager`, `engines.node >=26` and the ten scripts (stubs for `lint`, `lint:fix`, `format`, `format:check`, `test`, `test:ci` print the providing task and exit 1)
    - _Requirements: 1.3, 1.4, 1.5, 3.1, 3.2, 9.1, 9.2, 9.3_
  - [x] 2.2 Add the TypeScript and Vite configuration
    - Add `tsconfig.json`, `tsconfig.app.json` (strict flags, `@/*` path, `jsx: react-jsx`) and `tsconfig.node.json`
    - Add `vite.config.ts` with the React plugin, alias `@` → `src`, `server` and `preview` on port 5173 and `strictPort: true`
    - _Requirements: 6.1, 6.2, 7.1, 7.3, 7.4, 8.3_
  - [x] 2.3 Add the app entry files and folder skeleton
    - Add `index.html`, `public/favicon.svg`, `src/main.tsx` and `src/app/App.tsx` (placeholder heading)
    - Create the 14 `src/` folders from the design, with a `.gitkeep` in each folder that has no file
    - _Requirements: 8.1, 8.2, 8.4_
  - [x] 2.4 Install dependencies with exact versions and commit the lockfile
    - Under Node 26 run `corepack enable` and `pnpm add --save-exact react react-dom` and `pnpm add -D --save-exact typescript vite @vitejs/plugin-react @types/react @types/react-dom @types/node`, using the versions from task 1.1
    - Confirm `package.json` has no `^` or `~` and commit `pnpm-lock.yaml`
    - _Requirements: 1.2, 4.1_
  - [x] 2.5 Verify install, type check, build, dev server and stubs
    - Run `pnpm install --frozen-lockfile` on a clean copy and check the lockfile is unchanged
    - Run `pnpm install` under Node 22 and confirm the engine error
    - Run `pnpm typecheck` (exit 0), then add an unused variable and confirm it fails, then revert
    - Run `pnpm build` and check `dist/index.html` and hashed files under `dist/assets/`; confirm a type error leaves no `dist/`
    - Run `pnpm dev` in the background, `curl -sf http://localhost:5173/` for `id="root"`, and confirm a second start on a busy port fails; run `pnpm preview` on 5173
    - Confirm an `@/app/App` import resolves, and each stub script exits 1 with the task name
    - _Requirements: 3.3, 4.2, 5.1, 5.2, 5.3, 5.4, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 8.3, 9.2, 9.3_

- [x] 3. Checkpoint: scaffold works
  - Ensure all checks in task 2.5 pass, ask the user if questions arise.

- [x] 4. TK-11: Verify and correct the README guide
  - [x] 4.1 Walk the "Build and run locally" guide and update `frontend/README.md`
    - Follow install, develop and check steps against the real scaffold and correct any step that differs
    - Mark steps that need later tasks (config, Docker, login, silent login) with "works after TK-<n>"
    - Change the status line from "design" to the scaffolded state
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  - [x] 4.2 Add a script check for pins and document consistency
    - Add a small shell or Node check (kept out of the app bundle) that fails on `^` or `~` in `package.json`, a `.nvmrc` other than `26`, or a stack row without a version in `frontend/design/tech.md`
    - Run it and record the command in `frontend/README.md`
    - _Requirements: 1.1, 1.2, 1.4, 2.1_
  - [x] 4.3 Update backlog status
    - Set TK-11 and TK-12 status in their task files, in the FT-2 task table and in the epics README to the agreed done state, and tick their acceptance criteria
    - _Requirements: 10.2_

- [x] 5. Final checkpoint
  - Ensure install, typecheck, build and the pin check pass from a clean clone, ask the user if questions arise.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3"] },
    { "id": 3, "tasks": ["2.4"] },
    { "id": 4, "tasks": ["2.5"] },
    { "id": 5, "tasks": ["3"] },
    { "id": 6, "tasks": ["4.1", "4.2"] },
    { "id": 7, "tasks": ["4.3"] },
    { "id": 8, "tasks": ["5"] }
  ]
}
```
