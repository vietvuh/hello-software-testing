# E2E testing: a flow with redirects (OAuth2)

Login is the hardest journey to test: the browser leaves our app, visits Auth0, and comes back.
Only a browser-level test can follow the whole **OAuth2 Authorization Code flow with PKCE**.

```text
App ──redirect──> Auth0 login page ──redirect with code──> App ──code + verifier──> Auth0 ──tokens──> App
```

[TC-LOGIN-10](../../test/FT-8/test-cases/TC-LOGIN-10-TK-58-code-exchange-pkce.md): the code is exchanged with PKCE and no secret.

```typescript
test('TC-LOGIN-10 the code is exchanged with PKCE and no secret, for an API token @e2e', async ({
  page,
}) => {
  const { authorize, token, tokens } = await logIn(page);   // a real login on Auth0

  const asked = new URL(authorize.url()).searchParams;
  const sent = new URLSearchParams(token.postData() ?? '');
  expect(sent.get('grant_type')).toBe('authorization_code');
  expect(sent.has('client_secret')).toBe(false);
  expect(codeChallenge(sent.get('code_verifier') ?? '') === asked.get('code_challenge')).toBe(true);
});
```

- The test watches the **redirects and requests**, not only the screen.
- The test user's password comes from environment variables, never from the code.
- Traces and screenshots are switched off here, so secrets are not recorded.

> Speaker note: FAST, about 30 s. One sentence, then move on. If you are late, skip this one.

---

[← Previous](3_6-e2e-ui.md) · [Agenda](AGENDA.md) · [Section 3](3_0-automation-testing.md) · [Next →](3_8-performance-and-load.md) · 3.7
