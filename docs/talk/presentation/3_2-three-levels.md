# Three levels of automated testing

Automated tests do not all look the same. We group them by how much of the system they exercise.

```text
              /\
             /E2E\            few    user journeys across services
            /------\
           /  API   \         more   each service, function by function
          /----------\
         /    Unit    \       many   classes and functions in the code
        /--------------\

   Performance and load tests run beside the pyramid: the same system, under pressure.
```

| Level | What it checks | In this project | Slides |
| --- | --- | --- | --- |
| Unit | One function, class or component | `go test`, Vitest | [3.3](3_3-unit-tests.md), [3.4](3_4-test-doubles.md) |
| Functional | One service through its API | Playwright | [3.5](3_5-functional-testing.md) |
| End-to-end (E2E) | A whole journey, UI to backend | Playwright | [3.6](3_6-e2e-ui.md), [3.7](3_7-e2e-oauth2-flow.md) |
| Performance and load | Speed and behaviour under high workload | Grafana k6 (planned) | [3.8](3_8-performance-and-load.md) |

Every automated test still links back to where it came from:

```text
Requirement -> Epic -> Feature -> Story (AC) -> Task -> Test case -> Automated test -> CI run
REQ-APP-05     EP-4    FT-9       AC           TK-56   TC-GREET-02   greeting-auth.spec.ts
```

> Speaker note: FOCUS, about 2 min.

---

[← Previous](3_1-why-automate.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_3-unit-tests.md) · 3.2
