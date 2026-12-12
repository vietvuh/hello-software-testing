# TK-34 Lint, formatting and type check

| Field | Value |
| --- | --- |
| Issue | [#57](https://github.com/vietvuh/hello-software-testing/issues/57) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | Draft |
| Requirements | REQ-TST-09 |
| Depends on | TK-33 |
| Estimate | S |

## Description

Add ESLint 9 (flat config, `typescript-eslint` type-aware, `eslint-plugin-playwright`),
Prettier, `.editorconfig` and `npm run check`, as written in
[tech.md](../../../../playwright/design/tech.md#lint).

## Acceptance criteria

```gherkin
Scenario: Clean project passes
  When I run "npm run check"
  Then it succeeds with no warnings

Scenario Outline: Problem is caught
  Given a spec file with <problem>
  When I run "npm run check"
  Then it fails

  Examples:
    | problem                       |
    | a missing await on an expect  |
    | a type error                  |
    | unformatted code              |
```

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
