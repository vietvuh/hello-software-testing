import { test, expect } from '../../../src/fixtures/api.fixture';

interface HealthBody {
  status: string;
}

test('TC-HEALTH-04 health check returns 200 UP @api', async ({ healthClient }) => {
  const response = await healthClient.get();

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const body = (await response.json()) as HealthBody;
  expect(body).toStrictEqual({ status: 'UP' });
});

// TC-HEALTH-05: values from docs/test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md
const credentialRows: { label: string; headers: Record<string, string> }[] = [
  { label: 'no Authorization header', headers: {} },
  { label: 'Authorization Bearer abc', headers: { Authorization: 'Bearer abc' } },
  { label: 'Authorization empty Bearer', headers: { Authorization: 'Bearer ' } },
  { label: 'Authorization Basic', headers: { Authorization: 'Basic dXNlcjpwYXNz' } },
];

test.describe('TC-HEALTH-05 health check needs no credentials', () => {
  for (const { label, headers } of credentialRows) {
    test(`TC-HEALTH-05 health check needs no credentials: ${label} @api`, async ({
      healthClient,
    }) => {
      const response = await healthClient.get({ headers });

      expect(response.status()).toBe(200);
      expect((await response.json()) as HealthBody).toStrictEqual({ status: 'UP' });
    });
  }
});

// TC-HEALTH-06: values from docs/test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md
const inputRows: {
  label: string;
  options: { params?: Record<string, string>; headers?: Record<string, string> };
}[] = [
  { label: 'query verbose=1', options: { params: { verbose: '1' } } },
  { label: 'Accept application/xml', options: { headers: { Accept: 'application/xml' } } },
];

test.describe('TC-HEALTH-06 health check ignores extra client input', () => {
  for (const { label, options } of inputRows) {
    test(`TC-HEALTH-06 health check ignores extra client input: ${label} @api`, async ({
      healthClient,
    }) => {
      const response = await healthClient.get(options);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect((await response.json()) as HealthBody).toStrictEqual({ status: 'UP' });
    });
  }
});
