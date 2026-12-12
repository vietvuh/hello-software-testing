# TC-THEME-01 The color scheme follows the system preference

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-16](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-16-material3-theme.md), "Dark mode" |
| Related tasks | [TK-45](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-45-e2e-theme.md) (automation) |
| Type | Positive |
| Priority | Low |
| Automated test | `playwright/tests/e2e/public/theme.spec.ts` (`@e2e`) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment).

**Test data:** rows: browser color scheme `light`; `dark`.

**Steps:**

1. Emulate the color scheme of the row.
2. Open `/`.
3. Read the computed background color of the page.

**Expected result:** light row: a light background (relative luminance above 0.5). Dark row: a dark background (below 0.5).

Design: [test-design.md](../test-design.md).
