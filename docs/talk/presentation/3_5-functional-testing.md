# Functional testing: each service through its API

One level up, the service is running for real. Functional tests call its API (here HTTP; the same
idea applies to gRPC) and check the contract, **function by function, one service at a time**.

[TC-GREET-02](../../test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md): no token, no greeting.

```typescript
test('TC-GREET-02 a request without a token is rejected @api', async ({ greetingClient }) => {
  await expectTokenRequired(await greetingClient.get());
});
```

[TC-GREET-01](../../test/FT-9/test-cases/TC-GREET-01-TK-56-valid-token.md): a real token is
accepted.

```typescript
const response = await greetingClient.get({ headers: bearer(tokens.accessToken) });

expect(response.status()).toBe(200);
expect(await response.json()).toEqual({ message: `Hello ${name}` });
```

- Tool: **Playwright**, without a browser window. The frontend is not involved.
- The test title carries the **test case ID**.
- Clients (`greetingClient`) and assertions (`expectTokenRequired`) are written once and shared.
- Run the public ones with `npm run test:api:public` in `playwright/`.

> Speaker note: FAST, about 30 s. One sentence, then move on.

---

[← Previous](3_4-test-doubles.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_6-e2e-ui.md) · 3.5
