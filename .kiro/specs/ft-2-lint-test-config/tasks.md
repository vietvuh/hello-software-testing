# Implementation Plan

- [x] 1. TK-13: Formatting, lint and Git hooks
  - [x] 1.1 Add Prettier, EditorConfig and root `.gitattributes`
    - Install `prettier` with exact versions from the Pinned versions table; add `.prettierrc.json`, `.prettierignore` (includes `public/config.json`), `frontend/.editorconfig`
    - Create or extend the root `.gitattributes` (`* text=auto eol=lf`, binary types)
    - Replace the `format` and `format:check` stubs; format the existing files
    - Verify `pnpm format:check` passes, and fails on a temporary CRLF file and on a tab-indented file (then remove them)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 2.6_
  - [x] 1.2 Add the ESLint 9 flat config
    - Install `eslint`, `@eslint/js`, `globals`, `typescript-eslint`, the react-hooks, react-refresh, jsx-a11y and import plugins and `eslint-config-prettier` (exact versions; add rows for `@eslint/js` and `globals` to the Pinned versions table)
    - Add `eslint.config.js` as in the design; replace the `lint` and `lint:fix` stubs; fix findings in existing files
    - Verify `pnpm lint --max-warnings=0` and `pnpm typecheck` pass, and that an unnamed `<button>` is reported by jsx-a11y (then remove it)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_
  - [x] 1.3 Add Husky and lint-staged
    - Install `husky` and `lint-staged`; add `scripts/prepare.mjs`, the `prepare` script, `frontend/.husky/pre-commit` and the lint-staged config in `package.json`
    - Verify `pnpm install` still succeeds where `../.git` is absent (copy of `frontend/` in a temp dir)
    - Verify in a throwaway clone or git worktree that committing a staged file with an ESLint-fixable error is fixed and formatted by the hook
    - Run `pnpm check:pins`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 2.6_

- [x] 2. Checkpoint: format, lint and hooks work
  - Ensure `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck` and `pnpm build` pass, ask the user if questions arise.

- [x] 3. TK-14: Unit and component test setup
  - [x] 3.1 Install the test tools and add the Vitest config
    - Install `vitest`, `@vitest/coverage-v8`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom` and `msw` (exact versions)
    - Add `vitest.config.ts` (merged with Vite config, coverage thresholds 80/80/80/70, `main.tsx` and `src/test/**` excluded) and update the tsconfig `types` and includes
    - Replace the `test` and `test:ci` stubs; confirm `coverage/` is git-ignored
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_
  - [x] 3.2 Add the MSW server, test setup and `renderWithProviders`
    - Add `src/test/setup.ts`, `src/test/mocks/handlers.ts` (config, hello, greeting; exports `validConfig`), `src/test/mocks/server.ts` and `src/test/utils.tsx`
    - Set `onUnhandledRequest: 'error'`
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [x] 3.3 Write the first tests and verify the gate
    - Add `src/test/mocks/server.test.ts` (handlers answer, unhandled request fails) and `src/app/App.test.tsx`
    - Verify `pnpm test:ci` passes and writes `text`, `lcov` and `json-summary` reports; lower a test temporarily to confirm a threshold failure exits non-zero, then revert
    - Run `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck` and `pnpm check:pins`
    - _Requirements: 4.3, 4.4, 5.5_

- [x] 4. Checkpoint: tests work
  - Ensure `pnpm test:ci` and all TK-13 checks pass, ask the user if questions arise.

- [x] 5. TK-15: Load runtime configuration from /config.json
  - [x] 5.1 Verify the config template and git handling
    - Confirm `.gitignore` ignores `public/config.json` and not `public/config.json.tmp`; confirm `git ls-files` lists the template and not `config.json`
    - Make the template contain only placeholders for `backendUrl` and `idp.auth0.*`
    - _Requirements: 6.1, 6.2_
  - [x] 5.2 Add the Zod schema and the config loader
    - Install `zod` (exact version); add `src/config/schema.ts` (with `AppConfig`), `ConfigError` and `src/config/loadConfig.ts`
    - Write `schema.test.ts` and `loadConfig.test.ts` with MSW: valid (one request with `cache: 'no-store'`), 404, invalid JSON, no `backendUrl`, `backendUrl` not a URL, no `idp.auth0.clientId`, network error; include a test that the template parses
    - _Requirements: 6.5, 7.1, 7.2, 7.4, 8.1_
  - [x] 5.3 Add the provider, error screen and bootstrap
    - Add `ConfigContext.tsx` (`ConfigProvider`, `useConfig()` that throws outside the provider), `ConfigErrorScreen.tsx` ("Configuration error", `role="alert"`, plain HTML) and `src/app/bootstrap.tsx` with `start(rootEl)`; reduce `main.tsx` to calling it
    - Add `ConfigProvider` to `renderWithProviders`
    - Write tests for the provider, the error screen and `start()` (valid config renders App; every bad-config row renders the error screen, never a blank page)
    - _Requirements: 6.4, 7.3, 7.4, 7.5, 7.7, 8.1, 5.4_
  - [x] 5.4 Verify against the real dev server and update the documentation
    - Run `pnpm dev` with the current `config.json` and confirm the page renders; temporarily rename `config.json`, confirm the "Configuration error" screen with the hint, then restore it; confirm a changed `backendUrl` is picked up after a reload without a rebuild
    - Update `frontend/README.md` (copy step `cp public/config.json.tmp public/config.json`, new scripts, hooks, test setup, remove "works after TK-13/14/15" markers that are now true), `frontend/design/design.md` and `frontend/design/tech.md`
    - Add a note to TK-19 that `.dockerignore` must exclude `public/config.json`
    - _Requirements: 6.3, 7.6, 8.3_

- [x] 6. Final verification and backlog
  - [x] 6.1 Run the full check chain on a clean copy
    - On a copy of `frontend/` without `node_modules`, run `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci`, `pnpm build` and `pnpm check:pins`; confirm the lockfile is unchanged
    - _Requirements: 8.2_
  - [x] 6.2 Update backlog status
    - Set TK-13, TK-14 and TK-15 to `Done` in their task files and in the FT-2 task table under `docs/epics-and-stories/`
    - _Requirements: 8.4, 8.5_

## Task Dependency Graph
```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3"] },
    { "id": 3, "tasks": ["2"] },
    { "id": 4, "tasks": ["3.1"] },
    { "id": 5, "tasks": ["3.2"] },
    { "id": 6, "tasks": ["3.3"] },
    { "id": 7, "tasks": ["4"] },
    { "id": 8, "tasks": ["5.1"] },
    { "id": 9, "tasks": ["5.2"] },
    { "id": 10, "tasks": ["5.3"] },
    { "id": 11, "tasks": ["5.4"] },
    { "id": 12, "tasks": ["6.1"] },
    { "id": 13, "tasks": ["6.2"] }
  ]
}
```
