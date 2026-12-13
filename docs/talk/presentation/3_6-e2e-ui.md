# E2E testing: what the user sees

An API test checks an answer. An end-to-end test drives a real browser and checks what the user
sees, **from the frontend through to the services behind it**.

[TC-LAND-08](../../test/FT-12/test-cases/TC-LAND-08-TK-62-greeting-shown.md): a signed-in user
sees the greeting.

```typescript
test('TC-LAND-08 a signed-in user sees the greeting of /greeting @e2e', async ({
  landingPage, signedIn, greetingStub,
}) => {
  await signedIn();                                               // Arrange
  await landingPage.goto();                                       // Act

  await expect(landingPage.heading).toHaveText(greetingMessage);  // Assert
  expect(greetingStub.requests.map((r) => r.headers.authorization)).toEqual([
    `Bearer ${STUB_ACCESS_TOKEN}`,
  ]);
});
```

- In microservices, E2E tests follow a journey **across services**.
- **Public** tests stub Auth0 and the backend: fast, repeatable, no password.
- **Secured** tests use the real ones, to prove the pieces fit together.
- Habits that last: Arrange, Act, Assert; Page Objects (`landingPage`); independent tests; fix a
  flaky test, do not just retry it.

> Speaker note: FOCUS, about 2.5 min.

---

[← Previous](3_5-functional-testing.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_7-e2e-oauth2-flow.md) · 3.6
