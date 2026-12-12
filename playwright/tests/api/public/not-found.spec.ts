import { expectNotFound } from '../../../src/api/assertions/not-found';
import { expect, test } from '../../../src/fixtures/api.fixture';

// TC-ERR-16: paths from docs/test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md
const unknownPaths = ['/backend/v0/nope', '/backend', '/backend/', '/backend/v0', '/backend/v0/'];

test.describe('TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND', () => {
  for (const path of unknownPaths) {
    test(`TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND: GET ${path} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.get(path));
    });
  }
});

// TC-ERR-17: docs/test/FT-1/test-cases/TC-ERR-17-TK-4-unknown-api-version.md
test('TC-ERR-17 unknown API version returns ERR_NOT_FOUND @api', async ({ pathClient }) => {
  await expectNotFound(await pathClient.get('/backend/v1/health'));
});

// TC-ERR-18: near misses of a known path, docs/test/FT-1/test-cases/TC-ERR-18-TK-4-near-miss-path.md
const nearMissPaths = [
  '/backend/v0/health/',
  '/backend/v0/healthz',
  '/backend/v0/HEALTH',
  '/backend//v0/health',
];

test.describe('TC-ERR-18 near misses of a known path return ERR_NOT_FOUND', () => {
  for (const path of nearMissPaths) {
    test(`TC-ERR-18 near misses of a known path return ERR_NOT_FOUND: GET ${path} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.get(path));
    });
  }
});

// TC-ERR-22: paths outside /backend, docs/test/FT-1/test-cases/TC-ERR-22-TK-4-outside-backend.md
const outsidePaths = ['/', '/backendx', '/BACKEND/v0/health'];

test.describe('TC-ERR-22 paths outside /backend do not use the shared body', () => {
  for (const path of outsidePaths) {
    test(`TC-ERR-22 paths outside /backend do not use the shared body: GET ${path} @api`, async ({
      pathClient,
    }) => {
      const response = await pathClient.get(path);

      expect(response.status()).toBe(404);
      expect(await response.text()).not.toContain('error-code');
    });
  }
});

// TC-ERR-23: docs/test/FT-1/test-cases/TC-ERR-23-TK-4-token-on-unknown-path.md
test('TC-ERR-23 a token does not change the not-found answer @api', async ({ pathClient }) => {
  await expectNotFound(
    await pathClient.get('/backend/v0/nope', { headers: { Authorization: 'Bearer abc' } }),
  );
});

// TC-ERR-19: docs/test/FT-1/test-cases/TC-ERR-19-TK-4-unsupported-method.md
test.describe('TC-ERR-19 an unsupported method on a known path returns ERR_NOT_FOUND', () => {
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'PROPFIND']) {
    test(`TC-ERR-19 an unsupported method on a known path returns ERR_NOT_FOUND: ${method} @api`, async ({
      pathClient,
    }) => {
      const response = await pathClient.send(method, '/backend/v0/health');

      await expectNotFound(response);
      expect(response.headers()).not.toHaveProperty('allow');
    });
  }
});

// TC-ERR-20: docs/test/FT-1/test-cases/TC-ERR-20-TK-4-head-method.md
test('TC-ERR-20 HEAD on a known path returns 404 without a body @api', async ({ pathClient }) => {
  const response = await pathClient.send('HEAD', '/backend/v0/health');

  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(await response.text()).toBe('');
});

// TC-ERR-21: docs/test/FT-1/test-cases/TC-ERR-21-TK-4-unsupported-method-unknown-path.md
const unknownPathRequests = [
  { method: 'POST', data: {} },
  { method: 'OPTIONS', data: undefined }, // no Origin header, so not a preflight
];

test.describe('TC-ERR-21 an unsupported method on an unknown path returns ERR_NOT_FOUND', () => {
  for (const { method, data } of unknownPathRequests) {
    test(`TC-ERR-21 an unsupported method on an unknown path returns ERR_NOT_FOUND: ${method} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.send(method, '/backend/v0/nope', { data }));
    });
  }
});

// TC-ERR-24: docs/test/FT-1/test-cases/TC-ERR-24-TK-4-options-known-path.md
const optionsRows: { label: string; headers: Record<string, string> }[] = [
  { label: 'no extra header', headers: {} },
  {
    label: 'CORS preflight',
    headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'GET' },
  },
];

test.describe('TC-ERR-24 OPTIONS on a known path returns 204', () => {
  for (const { label, headers } of optionsRows) {
    test(`TC-ERR-24 OPTIONS on a known path returns 204: ${label} @api`, async ({ pathClient }) => {
      const response = await pathClient.send('OPTIONS', '/backend/v0/health', { headers });

      expect(response.status()).toBe(204);
      expect(await response.text()).toBe('');
    });
  }
});
