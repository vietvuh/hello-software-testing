// The greeting with real Auth0 tokens, taken at login by tests/setup/auth.setup.ts.
import { expectIllegalToken } from '../../../src/api/assertions/unauthorized';
import { readClaims, withChangedSignature, withClaims } from '../../../src/api/builders/jwt';
import { expect, test } from '../../../src/fixtures/api.fixture';

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

// TC-GREET-01: docs/test/FT-9/test-cases/TC-GREET-01-TK-56-valid-token.md
test('TC-GREET-01 a valid Auth0 access token is accepted @api', async ({
  greetingClient,
  tokens,
}) => {
  const response = await greetingClient.get({ headers: bearer(tokens.accessToken) });

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  // The name is the `full-name` claim, else `sub` (DEC-31).
  const claims = readClaims(tokens.accessToken);
  const name = String(claims['full-name'] || claims.sub);
  expect((await response.json()) as unknown).toEqual({ message: `Hello ${name}` });
});

// TC-GREET-09: docs/test/FT-9/test-cases/TC-GREET-09-TK-56-tampered-token.md
const tamperRows = [
  {
    label: 'sub changed',
    tamper: (token: string) =>
      withClaims(token, (claims) => {
        claims.sub = 'auth0|someone-else';
      }),
  },
  {
    label: 'exp moved one day ahead',
    tamper: (token: string) =>
      withClaims(token, (claims) => {
        claims.exp = Number(claims.exp) + 86_400;
      }),
  },
  { label: 'signature changed', tamper: withChangedSignature },
];

test.describe('TC-GREET-09 a changed real token is rejected', () => {
  for (const { label, tamper } of tamperRows) {
    test(`TC-GREET-09 a changed real token is rejected: ${label} @api`, async ({
      greetingClient,
      tokens,
    }) => {
      const headers = bearer(tamper(tokens.accessToken));

      await expectIllegalToken(await greetingClient.get({ headers }));
    });
  }
});

// TC-GREET-10: docs/test/FT-9/test-cases/TC-GREET-10-TK-56-id-token-audience.md
test('TC-GREET-10 an ID token is not accepted as an access token @api', async ({
  greetingClient,
  tokens,
}) => {
  await expectIllegalToken(await greetingClient.get({ headers: bearer(tokens.idToken) }));
});
