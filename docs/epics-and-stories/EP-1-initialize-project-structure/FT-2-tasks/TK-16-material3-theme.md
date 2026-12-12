# TK-16 Material 3 theme with MUI

| Field | Value |
| --- | --- |
| Issue | [#37](https://github.com/vietvuh/hello-software-testing/issues/37) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-NFR-04 |
| Depends on | TK-12 |
| Estimate | M |

## Description

Per DEC-14 and [frontend/design/design.md](../../../../frontend/design/design.md):

- Packages: `@mui/material`, `@emotion/react`, `@emotion/styled`, `@mui/icons-material`,
  `@fontsource/roboto` (or Roboto Flex).
- `src/theme/tokens.ts`: M3 color roles (light and dark) generated from a seed color with
  the Material Theme Builder, M3 type scale, corner radii.
- `src/theme/theme.ts`: `createTheme({ colorSchemes: { light, dark }, cssVariables: true,
  typography, shape })`.
- `src/theme/components.ts`: M3-style overrides (rounded buttons, filled/tonal/outlined,
  elevated cards).
- Light/dark follows the system preference, with a toggle in the top bar.

## Acceptance criteria

```gherkin
Scenario: Theme applied
  When the app renders
  Then MUI components use the M3 color roles and type scale from tokens.ts

Scenario: Dark mode
  Given the system prefers dark mode
  When the app opens
  Then the dark color scheme is used
  And the toggle switches between light and dark

Scenario: Contrast
  Then text on primary, surface and error colors meets WCAG AA contrast in both schemes
```

## Test cases

End-to-end cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-THEME-01](../../../test/FT-2/test-cases/TC-THEME-01-TK-16-follows-system-preference.md)
- [TC-THEME-02](../../../test/FT-2/test-cases/TC-THEME-02-TK-16-toggle-switches-scheme.md)
