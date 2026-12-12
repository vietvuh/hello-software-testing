import type { APIResponse } from '@playwright/test';
import { expectNoCorsAllowHeaders } from '../../../src/api/assertions/cors';
import { expectNotFound } from '../../../src/api/assertions/not-found';
import { expect, test } from '../../../src/fixtures/api.fixture';

// These cases assume the default setting CORS_ALLOWED_ORIGINS=http://localhost:5173.
const ALLOWED = 'http://localhost:5173';
const OTHER = 'http://evil.example';

/** A comma separated header such as `GET,OPTIONS` as lower-case items. */
function headerList(value: string | undefined): string[] {
  return (value ?? '').split(',').map((item) => item.trim().toLowerCase());
}

// TC-CORS-01: docs/test/FT-1/test-cases/TC-CORS-01-TK-31-preflight-allowed-origin.md
test.describe('TC-CORS-01 a preflight from an allowed origin is accepted', () => {
  for (const path of ['/backend/v0/health', '/backend/v0/nope']) {
    test(`TC-CORS-01 a preflight from an allowed origin is accepted: ${path} @api`, async ({
      corsClient,
    }) => {
      const response = await corsClient.preflight(path, ALLOWED, 'authorization');

      expect(response.status()).toBe(204);
      expect(await response.text()).toBe('');
      const headers = response.headers();
      expect(headers['access-control-allow-origin']).toBe(ALLOWED);
      const methods = headerList(headers['access-control-allow-methods']);
      expect(methods).toContain('get');
      expect(methods).not.toContain('head');
      expect(headerList(headers['access-control-allow-headers'])).toEqual(
        expect.arrayContaining(['authorization', 'content-type']),
      );
      expect(headers).not.toHaveProperty('access-control-allow-credentials');
    });
  }
});

// TC-CORS-02: docs/test/FT-1/test-cases/TC-CORS-02-TK-31-preflight-other-origin.md
test('TC-CORS-02 a preflight from another origin gets no CORS headers @api', async ({
  corsClient,
}) => {
  const response = await corsClient.preflight('/backend/v0/health', OTHER);

  expect(response.status()).toBe(204);
  expectNoCorsAllowHeaders(response);
});

// TC-CORS-03: docs/test/FT-1/test-cases/TC-CORS-03-TK-31-allowed-origin-on-responses.md
// Each row brings the check for its usual answer, which CORS must not change.
async function expectHealthUp(response: APIResponse): Promise<void> {
  expect(response.status()).toBe(200);
  expect((await response.json()) as unknown).toStrictEqual({ status: 'UP' });
}

const readableRows = [
  { method: 'GET', path: '/backend/v0/health', expectUsualAnswer: expectHealthUp },
  { method: 'GET', path: '/backend/v0/nope', expectUsualAnswer: expectNotFound },
  { method: 'POST', path: '/backend/v0/health', expectUsualAnswer: expectNotFound },
];

test.describe('TC-CORS-03 responses to an allowed origin are readable, errors included', () => {
  for (const { method, path, expectUsualAnswer } of readableRows) {
    test(`TC-CORS-03 responses to an allowed origin are readable, errors included: ${method} ${path} @api`, async ({
      pathClient,
    }) => {
      const response = await pathClient.send(method, path, { headers: { Origin: ALLOWED } });

      await expectUsualAnswer(response);
      expect(response.headers()['access-control-allow-origin']).toBe(ALLOWED);
      expect(response.headers()).not.toHaveProperty('access-control-allow-credentials');
    });
  }
});

// TC-CORS-04: docs/test/FT-1/test-cases/TC-CORS-04-TK-31-other-origin-on-responses.md
const unreadableRows: { label: string; headers: Record<string, string> }[] = [
  { label: 'another origin', headers: { Origin: OTHER } },
  { label: 'no Origin header', headers: {} },
];

test.describe('TC-CORS-04 responses to another origin or no origin carry no CORS header', () => {
  for (const { label, headers } of unreadableRows) {
    test(`TC-CORS-04 responses to another origin or no origin carry no CORS header: ${label} @api`, async ({
      healthClient,
    }) => {
      const response = await healthClient.get({ headers });

      expect(response.status()).toBe(200);
      expect((await response.json()) as unknown).toStrictEqual({ status: 'UP' });
      expect(response.headers()).not.toHaveProperty('access-control-allow-origin');
    });
  }
});

// TC-CORS-06: docs/test/FT-1/test-cases/TC-CORS-06-TK-31-near-miss-origin.md
const nearMissOrigins = [
  'http://localhost:5174',
  'https://localhost:5173',
  'http://localhost',
  'http://localhost.evil.example:5173',
  'null',
];

test.describe('TC-CORS-06 an origin close to the allowed one is not allowed', () => {
  for (const origin of nearMissOrigins) {
    test(`TC-CORS-06 an origin close to the allowed one is not allowed: ${origin} @api`, async ({
      corsClient,
    }) => {
      const response = await corsClient.preflight('/backend/v0/health', origin);

      expect(response.status()).toBe(204);
      expect(response.headers()).not.toHaveProperty('access-control-allow-origin');
    });
  }
});
