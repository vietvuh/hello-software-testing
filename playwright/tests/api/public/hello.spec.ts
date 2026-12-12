import type { APIResponse } from '@playwright/test';
import { expectNoCorsAllowHeaders } from '../../../src/api/assertions/cors';
import { expectNotFound } from '../../../src/api/assertions/not-found';
import { HelloClient, type HelloRequestOptions } from '../../../src/api/clients/hello.client';
import { expect, test } from '../../../src/fixtures/second-backend.fixture';

// Cases: docs/test/FT-5/test-cases/

interface HelloBody {
  message: string;
}

const FRONTEND = 'http://localhost:5173';

async function expectJson(response: APIResponse): Promise<HelloBody> {
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  return (await response.json()) as HelloBody;
}

test('TC-HELLO-01 the welcome endpoint returns a welcome message @api', async ({ helloClient }) => {
  const body = await expectJson(await helloClient.get());

  // The name depends on the running configuration: TC-HELLO-02 and 03 check it.
  expect(body).toStrictEqual({ message: expect.stringMatching(/^Welcome to \S/) as unknown });
});

// TC-HELLO-02 to 04 need their own APP_NAME, so each row starts a second backend.
const nameRows: { id: string; label: string; settings: Record<string, string>; name: string }[] = [
  {
    id: 'TC-HELLO-02',
    label: 'configured name',
    settings: { APP_NAME: 'Hello Testing' },
    name: 'Hello Testing',
  },
  { id: 'TC-HELLO-03', label: 'name not set', settings: {}, name: 'Hello Software Testing' },
  {
    id: 'TC-HELLO-03',
    label: 'empty name',
    settings: { APP_NAME: '' },
    name: 'Hello Software Testing',
  },
  {
    id: 'TC-HELLO-03',
    label: 'spaces only',
    settings: { APP_NAME: '   ' },
    name: 'Hello Software Testing',
  },
  {
    id: 'TC-HELLO-04',
    label: 'special characters',
    settings: { APP_NAME: 'Tom & "Jerry" <QA> Việt 测试' },
    name: 'Tom & "Jerry" <QA> Việt 测试',
  },
];

for (const { id, label, settings, name } of nameRows) {
  test(`${id} the message names the application: ${label} @api`, async ({
    playwright,
    backendBinary,
    startBackend,
  }) => {
    // Allowed here: the skip depends on the machine (no Go) and the fixture fails instead in CI.
    // eslint-disable-next-line playwright/no-skipped-test
    test.skip(backendBinary === null, 'Go is not installed: cannot start the second backend');
    const context = await playwright.request.newContext({
      baseURL: await startBackend(settings),
    });

    const body = await expectJson(await new HelloClient(context).get());

    expect(body).toStrictEqual({ message: `Welcome to ${name}` });
    await context.dispose();
  });
}

const inputRows: { label: string; options: HelloRequestOptions }[] = [
  { label: 'Authorization Bearer abc', options: { headers: { Authorization: 'Bearer abc' } } },
  {
    label: 'Authorization Basic',
    options: { headers: { Authorization: 'Basic dXNlcjpwYXNz' } },
  },
  { label: 'query name=Eve', options: { params: { name: 'Eve' } } },
  { label: 'Accept application/xml', options: { headers: { Accept: 'application/xml' } } },
];

for (const { label, options } of inputRows) {
  test(`TC-HELLO-05 extra input does not change the answer: ${label} @api`, async ({
    helloClient,
  }) => {
    const plain = await expectJson(await helloClient.get());

    const body = await expectJson(await helloClient.get(options));

    expect(body).toStrictEqual(plain);
  });
}

// HEAD has no body, so its row brings its own check.
async function expectHeadNotFound(response: APIResponse): Promise<void> {
  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(await response.body()).toHaveLength(0);
}

const methodRows = [
  { method: 'POST', check: expectNotFound },
  { method: 'PUT', check: expectNotFound },
  { method: 'PATCH', check: expectNotFound },
  { method: 'DELETE', check: expectNotFound },
  { method: 'HEAD', check: expectHeadNotFound },
];

for (const { method, check } of methodRows) {
  test(`TC-HELLO-06 unsupported methods on hello return 404: ${method} @api`, async ({
    pathClient,
  }) => {
    const response = await pathClient.send(method, '/backend/v0/hello');

    await check(response);
    expect(response.headers()['allow']).toBeUndefined();
  });
}

const optionsRows: { label: string; headers: Record<string, string> }[] = [
  { label: 'no extra header', headers: {} },
  {
    label: 'CORS preflight',
    headers: { Origin: FRONTEND, 'Access-Control-Request-Method': 'GET' },
  },
];

for (const { label, headers } of optionsRows) {
  test(`TC-HELLO-07 OPTIONS on hello returns 204: ${label} @api`, async ({ pathClient }) => {
    const response = await pathClient.send('OPTIONS', '/backend/v0/hello', { headers });

    expect(response.status()).toBe(204);
    expect(await response.body()).toHaveLength(0);
  });
}

test('TC-HELLO-08 the frontend origin can read the welcome message @api', async ({
  helloClient,
}) => {
  const response = await helloClient.get({ headers: { Origin: FRONTEND } });

  await expectJson(response);
  expect(response.headers()['access-control-allow-origin']).toBe(FRONTEND);
  expect(response.headers()['access-control-allow-credentials']).toBeUndefined();
});

test('TC-HELLO-08 another origin cannot read the welcome message @api', async ({ helloClient }) => {
  const response = await helloClient.get({ headers: { Origin: 'http://evil.example' } });

  await expectJson(response);
  expectNoCorsAllowHeaders(response);
});

const nearMisses = [
  '/backend/v0/hello/',
  '/backend/v0/Hello',
  '/backend/v0/helloo',
  '/backend/v1/hello',
];

for (const path of nearMisses) {
  test(`TC-HELLO-09 near misses of hello return 404: ${path} @api`, async ({ pathClient }) => {
    await expectNotFound(await pathClient.get(path));
  });
}
