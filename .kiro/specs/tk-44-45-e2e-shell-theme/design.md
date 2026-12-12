# Design Document

## Overview

Two spec files under `tests/e2e/public/` automate TC-SHELL-01 to 05 and TC-THEME-01 on the
TK-41 to TK-43 fixtures and page objects. TC-THEME-02 stays `Blocked`.

## What the running app renders

Checked on `http://localhost:5173` (Compose stack):

| Item | Observed |
| --- | --- |
| `banner` | Text "Hello Software Testing", a theme toggle button, link **Login** to `#/login` |
| `main` | One `h1`: Welcome, Login, Profile, or Not found (`/#/nope`, `/#/login/extra`) |
| `body` background | Light `rgb(254, 247, 255)`, dark `rgb(20, 18, 24)`, following the system preference |
| `html` background | Transparent |
| Theme toggle | **Does not change any color**, see below |

## Defect found: the theme toggle has no effect

Clicking "Switch to dark theme" changes the button label to "Switch to light theme", but the
page and top bar colors stay the same. `frontend/src/theme/theme.ts` sets `cssVariables: true`
without a `colorSchemeSelector`, so the dark colors apply only through the
`prefers-color-scheme` media query and `setMode` changes no CSS. This fails the TK-16
criterion "the toggle switches between light and dark" (TK-16 is marked `Done`).

It is a frontend defect, so it is fixed outside these tasks (`AGENTS.md`, "Scope of work").
Likely fix, not verified: `cssVariables: { colorSchemeSelector: 'class' }`.

TC-THEME-02 stays `Blocked`: the case is blocked because the toggle's accessible name is not
specified, and the name the code uses today is not a specification. Unblocking it needs that
name recorded in TK-16 or the test design, and the defect fixed.

## Architecture

```text
tests/e2e/public/app-shell.spec.ts   TC-SHELL-01 to 05
tests/e2e/public/theme.spec.ts       TC-THEME-01
        │
        ▼
src/fixtures/ui.fixture.ts     configStub, page objects
src/ui/components/top-bar.ts   + titleText()
src/ui/pages/app-shell.page.ts + backgroundColor()
src/ui/color.ts                relativeLuminance()
```

| File | Change | Why |
| --- | --- | --- |
| `top-bar.ts` | `titleText()`: the banner text without the **Login** label | The title has no role, and its wording is an open question |
| `app-shell.page.ts` | `backgroundColor()`: computed `background-color` of `body` | Keeps the DOM access out of the spec |
| `src/ui/color.ts` | `relativeLuminance(cssColor)`: WCAG formula; throws unless the color is an opaque `rgb()` | A transparent background reads as black and would pass the dark row |

## Test design per case

Every test stubs the valid config in a `beforeEach`.

| Case | Rows | Approach |
| --- | --- | --- |
| TC-SHELL-01 | `/`, `/#/login`, `/#/profile` | Heading of the row visible in `main`, banner visible, then no "Not found" |
| TC-SHELL-02 | `/#/nope`, `/#/login/extra` | "Not found" visible in `main`, banner visible |
| TC-SHELL-03 | `/`, `/#/login`, `/#/profile`, `/#/nope` | `titleText()` not empty; **Login** `href` ends with `#/login` |
| TC-SHELL-04 | one | Click **Login**; URL and "Login" heading; `requestCount` stays 1 |
| TC-SHELL-05 | one | Click **Login**, `goBack`, `goForward`, `reload`; URL and heading after each |
| TC-THEME-01 | `light`, `dark` | `emulateMedia`, open `/`, wait for "Welcome", judge the luminance |

That is 13 new tests.

## Verification

- `npm run check`, `npm run test:e2e:public`, and a `--repeat-each=5` run.
- Show that TC-THEME-01 can fail: run it once with the emulation removed. The `dark` row
  must fail.
- No property-based tests: fixed, designed cases with listed data rows.

## Risks and open points

- TK-44 depends on TK-42 and TK-43 work that is not committed yet. Committing that first keeps
  one task per pull request.
- FT-4 and FT-10 will change the "Welcome" and "Profile" pages and update TC-SHELL-01 then.
