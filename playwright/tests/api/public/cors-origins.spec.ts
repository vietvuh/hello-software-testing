import { CorsClient } from '../../../src/api/clients/cors.client';
import { expect, test } from '../../../src/fixtures/second-backend.fixture';

// TC-CORS-05: docs/test/FT-1/test-cases/TC-CORS-05-TK-31-several-origins.md
// Runs against a second backend started with CORS_ALLOWED_ORIGINS="http://a.test, http://b.test".
test('TC-CORS-05 every listed origin is allowed @api', async ({
  playwright,
  backendBinary,
  startBackend,
}) => {
  // Allowed here: the skip depends on the machine (no Go) and the fixture fails instead in CI.
  // eslint-disable-next-line playwright/no-skipped-test
  test.skip(backendBinary === null, 'Go is not installed: cannot start the second backend');
  const baseURL = await startBackend({ CORS_ALLOWED_ORIGINS: 'http://a.test, http://b.test' });
  const context = await playwright.request.newContext({ baseURL });
  const client = new CorsClient(context);
  const rows = [
    { origin: 'http://a.test', allowed: 'http://a.test' },
    { origin: 'http://b.test', allowed: 'http://b.test' },
    { origin: 'http://localhost:5173', allowed: undefined }, // the default is no longer listed
  ];

  for (const { origin, allowed } of rows) {
    const response = await client.preflight('/backend/v0/health', origin);

    expect(response.status(), origin).toBe(204);
    expect(response.headers()['access-control-allow-origin'], origin).toBe(allowed);
  }
  await context.dispose();
});
