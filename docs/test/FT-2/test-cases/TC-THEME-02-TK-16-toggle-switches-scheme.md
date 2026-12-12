# TC-THEME-02 The toggle switches between light and dark

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Task / AC | [TK-16](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-16-material3-theme.md), "Dark mode": toggle |
| Related tasks | [TK-45](../../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-45-e2e-theme.md) (automation) |
| Type | State transition |
| Priority | Low |
| Automated test | Blocked: the accessible name of the toggle is not specified ([open questions](../test-design.md#open-questions)) |

**Preconditions:** the frontend is running on `http://localhost:5173`; `/config.json` is stubbed with the valid config of the [test design](../test-design.md#test-environment); browser color scheme `light`.

**Test data:** the toggle in the top bar.

**Steps:**

1. Open `/`.
2. Activate the theme toggle.
3. Activate it again.

**Expected result:** the background is dark after step 2 and light again after step 3.

Design: [test-design.md](../test-design.md).
