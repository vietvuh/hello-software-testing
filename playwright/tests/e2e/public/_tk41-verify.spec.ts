// Temporary verification of the TK-41 configStub fixture. Not a designed case.
// Deleted in Task 6 of the tk-41-e2e-ui-foundation spec.
import { expect, test } from '../../../src/fixtures/ui.fixture';

test.describe('TK-41 configStub verification @e2e', () => {
  test('TK-41 stub 404 shows the config error page and counts one request', async ({
    page,
    configStub,
    configErrorPage,
  }) => {
    await configStub.set({ status: 404, body: 'not found' });
    await page.goto('/');
    await expect(configErrorPage.heading).toBeVisible();
    expect(configStub.requestCount).toBe(1);
  });

  test('TK-41 stub returns a raw non-JSON body with status 200', async ({ page, configStub }) => {
    await page.goto('/');
    await configStub.set({ status: 200, body: '<html>not json</html>' });
    const result = await page.evaluate(async () => {
      const response = await fetch('/config.json');
      return { status: response.status, text: await response.text() };
    });
    expect(result).toEqual({ status: 200, text: '<html>not json</html>' });
  });

  test('TK-41 hold keeps a request pending until release', async ({ page, configStub }) => {
    await page.goto('/');
    const before = configStub.requestCount;
    configStub.hold();
    await page.evaluate(() => {
      const w = window as unknown as { __done: boolean; __status: Promise<number> };
      w.__done = false;
      w.__status = fetch('/config.json').then((response) => {
        w.__done = true;
        return response.status;
      });
    });
    await expect.poll(() => configStub.requestCount).toBe(before + 1);
    expect(await page.evaluate(() => (window as unknown as { __done: boolean }).__done)).toBe(
      false,
    );
    await configStub.release();
    const status = await page.evaluate(
      () => (window as unknown as { __status: Promise<number> }).__status,
    );
    expect(status).toBe(200);
  });

  test('TK-41 abort makes the request fail', async ({ page, configStub }) => {
    await page.goto('/');
    await configStub.abort();
    const outcome = await page.evaluate(() =>
      fetch('/config.json').then(
        () => 'resolved',
        () => 'rejected',
      ),
    );
    expect(outcome).toBe('rejected');
  });
});
