// The greeting is private. These cases need no credentials: every token here is rejected.
// TC-GREET-01, 09 and 10 need a real login and belong in tests/api/secured/.
import type { APIResponse } from '@playwright/test';
import { expectNotFound } from '../../../src/api/assertions/not-found';
import { expectIllegalToken, expectTokenRequired } from '../../../src/api/assertions/unauthorized';
import type { GreetingRequestOptions } from '../../../src/api/clients/greeting.client';
import { foreignKeyToken, hmacToken, unsignedToken } from '../../../src/api/builders/jwt';
import { expect, test } from '../../../src/fixtures/api.fixture';

const PATH = '/backend/v0/greeting';
// The default of CORS_ALLOWED_ORIGINS.
const ALLOWED = 'http://localhost:5173';

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

// TC-GREET-02: docs/test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md
test('TC-GREET-02 a request without a token is rejected @api', async ({ greetingClient }) => {
  await expectTokenRequired(await greetingClient.get());
});

// TC-GREET-03: docs/test/FT-9/test-cases/TC-GREET-03-TK-56-empty-bearer.md
test.describe('TC-GREET-03 an empty bearer counts as a missing token', () => {
  for (const value of ['Bearer ', 'Bearer']) {
    test(`TC-GREET-03 an empty bearer counts as a missing token: "${value}" @api`, async ({
      greetingClient,
    }) => {
      await expectTokenRequired(await greetingClient.get({ headers: { Authorization: value } }));
    });
  }
});

// TC-GREET-04: docs/test/FT-9/test-cases/TC-GREET-04-TK-56-token-outside-header.md
const outsideRows: { label: string; options: GreetingRequestOptions }[] = [
  { label: 'query string', options: { params: { access_token: 'abc.def.ghi' } } },
  { label: 'cookie', options: { headers: { Cookie: 'access_token=abc.def.ghi' } } },
  { label: 'another header', options: { headers: { 'X-Access-Token': 'abc.def.ghi' } } },
];

test.describe('TC-GREET-04 a token outside the Authorization header is ignored', () => {
  for (const { label, options } of outsideRows) {
    test(`TC-GREET-04 a token outside the Authorization header is ignored: ${label} @api`, async ({
      greetingClient,
    }) => {
      await expectTokenRequired(await greetingClient.get(options));
    });
  }
});

// TC-GREET-05: docs/test/FT-9/test-cases/TC-GREET-05-TK-56-wrong-scheme.md
test.describe('TC-GREET-05 a scheme other than Bearer is rejected', () => {
  for (const value of [
    'Basic dXNlcjpwYXNz',
    'Token abc.def.ghi',
    'abc.def.ghi',
    'Bearerabc.def.ghi',
  ]) {
    test(`TC-GREET-05 a scheme other than Bearer is rejected: ${value} @api`, async ({
      greetingClient,
    }) => {
      await expectIllegalToken(await greetingClient.get({ headers: { Authorization: value } }));
    });
  }
});

// TC-GREET-06: docs/test/FT-9/test-cases/TC-GREET-06-TK-56-malformed-token.md
const malformedRows = [
  { label: 'not a JWT', token: 'not-a-jwt' },
  { label: 'two parts', token: 'abc.def' },
  { label: 'not base64 JSON', token: 'abc.def.ghi' },
  { label: 'two words', token: 'abc def' },
  { label: '8,000 letters', token: 'a'.repeat(8000) },
];

test.describe('TC-GREET-06 a malformed token is rejected', () => {
  for (const { label, token } of malformedRows) {
    test(`TC-GREET-06 a malformed token is rejected: ${label} @api`, async ({ greetingClient }) => {
      await expectIllegalToken(await greetingClient.get({ headers: bearer(token) }));
    });
  }
});

// TC-GREET-07: docs/test/FT-9/test-cases/TC-GREET-07-TK-56-foreign-key.md
test.describe('TC-GREET-07 a JWT signed by another key is rejected', () => {
  for (const { label, kid } of [
    { label: 'unknown kid', kid: 'playwright' },
    { label: 'no kid', kid: undefined },
  ]) {
    test(`TC-GREET-07 a JWT signed by another key is rejected: ${label} @api`, async ({
      greetingClient,
    }) => {
      const headers = bearer(foreignKeyToken(kid));

      await expectIllegalToken(await greetingClient.get({ headers }));
    });
  }
});

// TC-GREET-08: docs/test/FT-9/test-cases/TC-GREET-08-TK-56-algorithm-attacks.md
test.describe('TC-GREET-08 unsigned and HMAC tokens are rejected', () => {
  for (const { label, build } of [
    { label: 'alg none', build: unsignedToken },
    { label: 'HS256', build: hmacToken },
  ]) {
    test(`TC-GREET-08 unsigned and HMAC tokens are rejected: ${label} @api`, async ({
      greetingClient,
    }) => {
      await expectIllegalToken(await greetingClient.get({ headers: bearer(build()) }));
    });
  }
});

// TC-GREET-11: docs/test/FT-9/test-cases/TC-GREET-11-TK-56-cors.md
function expectReadableByFrontend(response: APIResponse): void {
  expect(response.headers()['access-control-allow-origin']).toBe(ALLOWED);
  expect(response.headers()).not.toHaveProperty('access-control-allow-credentials');
}

test.describe('TC-GREET-11 the frontend origin can call the greeting and read a 401', () => {
  test('TC-GREET-11 the frontend origin can call the greeting and read a 401: preflight @api', async ({
    corsClient,
  }) => {
    const response = await corsClient.preflight(PATH, ALLOWED, 'authorization');

    expect(response.status()).toBe(204);
    expect(response.headers()['access-control-allow-headers']).toMatch(/authorization/i);
    expectReadableByFrontend(response);
  });

  for (const { label, headers, expectBody } of [
    { label: 'no token', headers: {}, expectBody: expectTokenRequired },
    { label: 'bad token', headers: bearer('not-a-jwt'), expectBody: expectIllegalToken },
  ]) {
    test(`TC-GREET-11 the frontend origin can call the greeting and read a 401: ${label} @api`, async ({
      greetingClient,
    }) => {
      const response = await greetingClient.get({ headers: { ...headers, Origin: ALLOWED } });

      expect(response.status()).toBe(401);
      await expectBody(response);
      expectReadableByFrontend(response);
    });
  }
});

// TC-GREET-12: docs/test/FT-9/test-cases/TC-GREET-12-TK-56-methods.md
async function expectEmptyBody(response: APIResponse): Promise<void> {
  expect(await response.text()).toBe('');
}

const methodRows = [
  { method: 'POST', status: 404, expectBody: expectNotFound },
  { method: 'PUT', status: 404, expectBody: expectNotFound },
  { method: 'PATCH', status: 404, expectBody: expectNotFound },
  { method: 'DELETE', status: 404, expectBody: expectNotFound },
  { method: 'HEAD', status: 404, expectBody: expectEmptyBody },
  { method: 'OPTIONS', status: 204, expectBody: expectEmptyBody },
];

test.describe('TC-GREET-12 other methods on the greeting are not found or preflight only', () => {
  for (const { method, status, expectBody } of methodRows) {
    for (const { label, headers } of [
      { label: 'no token', headers: {} },
      { label: 'bad token', headers: bearer('not-a-jwt') },
    ]) {
      test(`TC-GREET-12 other methods on the greeting are not found or preflight only: ${method}, ${label} @api`, async ({
        pathClient,
      }) => {
        const response = await pathClient.send(method, PATH, { headers });

        expect(response.status()).toBe(status);
        await expectBody(response);
      });
    }
  }
});

// TC-GREET-13: docs/test/FT-9/test-cases/TC-GREET-13-TK-56-near-miss-path.md
test.describe('TC-GREET-13 near misses of the greeting path are not found', () => {
  for (const path of [
    '/backend/v0/greeting/',
    '/backend/v0/Greeting',
    '/backend/v0/greetings',
    '/backend/v1/greeting',
  ]) {
    test(`TC-GREET-13 near misses of the greeting path are not found: ${path} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.get(path));
    });
  }
});
