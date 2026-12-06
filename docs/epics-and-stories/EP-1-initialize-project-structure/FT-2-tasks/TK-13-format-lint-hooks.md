# TK-13 Formatting, lint and Git hooks

| Field | Value |
| --- | --- |
| Issue | [#34](https://github.com/vietvuh/hello-software-testing/issues/34) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-CON-07, REQ-DEL-08 |
| Depends on | TK-12 |
| Estimate | M |

## Description

- Prettier (`.prettierrc.json`: LF, 2 spaces, single quotes, trailing commas, width 100),
  `.prettierignore`, `frontend/.editorconfig`.
- Root `.gitattributes` (`* text=auto eol=lf` plus binary types). Shared with the
  backend (FT-1 TK-6): whichever task lands first creates it, the other extends it.
- ESLint 9 flat config: `@eslint/js`, typescript-eslint `strictTypeChecked` +
  `stylisticTypeChecked`, react-hooks, react-refresh, jsx-a11y, import,
  `eslint-config-prettier` last.
- Husky in `frontend/.husky` (`prepare` script points there from the repo root) and
  lint-staged running `eslint --fix` and `prettier --write` on staged files.

Full config contents: [frontend-techstack-and-layout.md](../../../references/frontend-techstack-and-layout.md) §2.3, §2.4.

## Acceptance criteria

```gherkin
Scenario: Clean code passes
  When I run "pnpm format:check", "pnpm lint --max-warnings=0" and "pnpm typecheck"
  Then all pass

Scenario: Formatting rule enforced
  Given a file with CRLF line endings or tab indentation
  When "pnpm format:check" runs
  Then it fails

Scenario: Accessibility lint
  Given a <button> with no accessible name
  When ESLint runs
  Then jsx-a11y reports it

Scenario: Pre-commit hook
  Given a staged file with a lint error that ESLint can fix
  When I commit
  Then the hook fixes and formats it before the commit is created
```
