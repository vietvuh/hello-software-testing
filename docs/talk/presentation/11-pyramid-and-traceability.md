# Test pyramid and traceability

```text
              /\
             /E2E\            few    browser journeys        (Playwright)
            /------\
           /  API   \         more   contracts over HTTP     (Playwright)
          /----------\
         /    Unit    \       many   rules inside the code   (go test, Vitest)
        /--------------\
```

Every item links to the one before it:

```text
Requirement -> Epic -> Feature -> Story (AC) -> Task -> Test case -> Automated test -> CI run
REQ-APP-05     EP-4    FT-9       AC           TK-56   TC-GREET-02   greeting-auth.spec.ts
```

In microservices, API and contract tests usually pay off more than UI tests.

---

[← Previous](10-unit-tests.md) · [Agenda](AGENDA.md) · [Next →](12-test-design-top-down.md) · 11/22
