# From test case to automated test

Once a test case is written, we can run it by hand or turn it into code.

Automate when three things are ready:

1. The **test design** is clear.
2. The **test cases** are clearly defined.
3. The **expected result** is exact.

```typescript
test('TC-LAND-01 a visitor sees the top bar and the welcome message @e2e',
  async ({ helloStub, landingPage, topBar }) => {
    await helloStub.set(ok);                                      // test data
    await landingPage.goto();                                     // step
    await expect(landingPage.heading).toHaveText(welcomeMessage); // expected
    await expect(topBar.login()).toBeVisible();
  });
```

The [test case list](../../../playwright/test-cases/e2e/README.md) shows which spec file automates each case, and its status.

> Speaker note: FAST, about 30 s. One sentence, then move on.

---

[← Previous](2_10-test-case-structure.md) · [Agenda](AGENDA.md) · [Section 2](2_0-test-design-and-test-cases.md) · [Next →](2_12-why-manual-testing.md) · 2.11
