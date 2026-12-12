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
