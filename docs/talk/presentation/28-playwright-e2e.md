# E2E: what the user sees

[TC-LAND-08](../../test/FT-12/test-cases/TC-LAND-08-TK-62-greeting-shown.md): a signed-in
user sees the greeting.

```typescript
test('TC-LAND-08 a signed-in user sees the greeting of /greeting @e2e', async ({
  landingPage, signedIn, greetingStub, helloStub,
}) => {
  await signedIn();                                            // Arrange
  await landingPage.goto();                                    // Act

  await expect(landingPage.heading).toHaveText(greetingMessage);  // Assert
  expect(greetingStub.requests.map((request) => request.headers.authorization)).toEqual([
    `Bearer ${STUB_ACCESS_TOKEN}`,
  ]);
  expect(helloStub.requestCount).toBe(0);
});
```

- **Stubs** replace Auth0 and the backend: fast, repeatable, no password needed.
- A few **secured** tests log in for real, to prove the pieces fit together.
- Page Objects (`landingPage`), role-based locators, auto-waiting, trace viewer.
- Flaky test? Fix the cause; do not add `sleep`.

---

[← Previous](27-playwright.md) · [Agenda](AGENDA.md) · [Next →](29-test-code-patterns.md) · 28/34
