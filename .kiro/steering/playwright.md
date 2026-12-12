---
inclusion: fileMatch
fileMatchPattern: "playwright/**"
---

# Playwright steering

When working on anything under `playwright/`, follow the Playwright design documents. They
are the source of truth for the automated functional and E2E tests and must be updated in
the same change when the test project changes. Work only inside `playwright/`, plus the
`docs/` traceability updates (see AGENTS.md "Scope of work").

- Write the test case in `docs/test/` before the automated test (`testing.md` steering).
- Keep `playwright/test-cases/` in step with the specs.
- Project layout and "Adding a test case" are in `playwright/design/design.md`.

#[[file:playwright/design/product.md]]
#[[file:playwright/design/tech.md]]
#[[file:playwright/design/design.md]]
