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
