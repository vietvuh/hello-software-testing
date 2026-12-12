import { http, HttpResponse } from 'msw';

import { API_ERROR_CODES, ApiError } from './ApiError';
import { createApiClient, joinUrl } from './client';

import { server } from '@/test/mocks/server';

const BASE = 'http://backend.test:8000';
const client = createApiClient(BASE);

async function rejection(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('Expected the promise to reject');
}

describe('joinUrl', () => {
  it.each([
    ['http://h:8000', '/backend/v0/hello'],
    ['http://h:8000/', '/backend/v0/hello'],
    ['http://h:8000//', '/backend/v0/hello'],
    ['http://h:8000///', '///backend/v0/hello'],
    ['http://h:8000', 'backend/v0/hello'],
    ['http://h:8000/', 'backend/v0/hello'],
  ])('joins %s and %s with exactly one slash', (base, path) => {
    expect(joinUrl(base, path)).toBe('http://h:8000/backend/v0/hello');
  });
});

describe('createApiClient', () => {
  it('uses the configured backend and parses a 2xx JSON body', async () => {
    let requested = '';
    server.use(
      http.get(`${BASE}/backend/v0/hello`, ({ request }) => {
        requested = request.url;
        return HttpResponse.json({ message: 'Welcome to X' });
      }),
    );

    await expect(client.get('/backend/v0/hello')).resolves.toEqual({ message: 'Welcome to X' });
    expect(requested).toBe(`${BASE}/backend/v0/hello`);
  });

  it('types an error body (401 ERR_TOKEN_REQUIRED)', async () => {
    server.use(
      http.get(`${BASE}/backend/v0/greeting`, () =>
        HttpResponse.json(
          { 'error-code': 'ERR_TOKEN_REQUIRED', 'error-message': 'Token is missing' },
          { status: 401 },
        ),
      ),
    );

    const error = await rejection(client.get('/backend/v0/greeting'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 401,
      code: 'ERR_TOKEN_REQUIRED',
      message: 'Token is missing',
    });
  });

  it('sends the bearer token and the Accept header', async () => {
    let headers: Headers | undefined;
    server.use(
      http.get(`${BASE}/backend/v0/greeting`, ({ request }) => {
        headers = request.headers;
        return HttpResponse.json({ message: 'Hello Test User' });
      }),
    );

    await client.get('/backend/v0/greeting', { token: 'abc' });
    expect(headers?.get('authorization')).toBe('Bearer abc');
    expect(headers?.get('accept')).toBe('application/json');
  });

  it('sends no Authorization header without a token, and does not reuse an earlier token', async () => {
    const seen: (string | null)[] = [];
    server.use(
      http.get(`${BASE}/backend/v0/hello`, ({ request }) => {
        seen.push(request.headers.get('authorization'));
        return HttpResponse.json({ message: 'ok' });
      }),
    );

    await client.get('/backend/v0/hello', { token: 'first' });
    await client.get('/backend/v0/hello');
    expect(seen).toEqual(['Bearer first', null]);
  });

  it.each([404, 500, 503])('rejects an HTML error body (%i) with ApiError', async (status) => {
    server.use(
      http.get(
        `${BASE}/backend/v0/hello`,
        () =>
          new HttpResponse('<html>Bad</html>', {
            status,
            headers: { 'Content-Type': 'text/html' },
          }),
      ),
    );

    const error = await rejection(client.get('/backend/v0/hello'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status, code: API_ERROR_CODES.unexpected });
  });

  it('rejects an invalid 2xx JSON body with ApiError', async () => {
    server.use(
      http.get(`${BASE}/backend/v0/hello`, () => new HttpResponse('not json', { status: 200 })),
    );

    const error = await rejection(client.get('/backend/v0/hello'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 200, code: API_ERROR_CODES.invalid });
  });

  it('rejects a network failure with ApiError and no status', async () => {
    server.use(http.get(`${BASE}/backend/v0/hello`, () => HttpResponse.error()));

    const error = await rejection(client.get('/backend/v0/hello'));
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: undefined, code: API_ERROR_CODES.network });
  });

  it('rethrows an abort unchanged', async () => {
    const reason = new DOMException('stop', 'AbortError');
    const controller = new AbortController();
    controller.abort(reason);

    const error = await rejection(client.get('/backend/v0/hello', { signal: controller.signal }));
    expect(error).toBe(reason);
    expect(error).not.toBeInstanceOf(ApiError);
  });
});
