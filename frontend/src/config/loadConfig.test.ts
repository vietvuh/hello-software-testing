import { http, HttpResponse } from 'msw';

import { server } from '../test/mocks/server';
import { validConfig } from '../test/mocks/handlers';

import { ConfigError } from './ConfigError';
import { loadConfig } from './loadConfig';

describe('loadConfig', () => {
  it('returns the config with one no-store request', async () => {
    const fetchSpy = vi.fn<typeof fetch>((input, init) => fetch(input, init));
    await expect(loadConfig(fetchSpy)).resolves.toEqual(validConfig);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy).toHaveBeenCalledWith('/config.json', { cache: 'no-store' });
  });

  it('explains a 404 and hints at the template', async () => {
    server.use(http.get('*/config.json', () => new HttpResponse(null, { status: 404 })));
    await expect(loadConfig()).rejects.toThrow(
      '/config.json was not found (404). Copy public/config.json.tmp to public/config.json.',
    );
  });

  it('reports other HTTP errors with the status', async () => {
    server.use(http.get('*/config.json', () => new HttpResponse(null, { status: 500 })));
    await expect(loadConfig()).rejects.toThrow('/config.json could not be loaded (HTTP 500).');
  });

  it('rejects invalid JSON', async () => {
    server.use(http.get('*/config.json', () => new HttpResponse('{not json', { status: 200 })));
    await expect(loadConfig()).rejects.toThrow('/config.json is not valid JSON.');
  });

  it('names backendUrl when it is missing', async () => {
    const config: Record<string, unknown> = structuredClone(validConfig);
    delete config.backendUrl;
    server.use(http.get('*/config.json', () => HttpResponse.json(config)));
    await expect(loadConfig()).rejects.toThrow(/^\/config\.json is invalid: backendUrl: /);
  });

  it('names backendUrl when it is not a URL', async () => {
    server.use(
      http.get('*/config.json', () => HttpResponse.json({ ...validConfig, backendUrl: 'nope' })),
    );
    await expect(loadConfig()).rejects.toThrow(/^\/config\.json is invalid: backendUrl: /);
  });

  it('names idp.auth0.clientId when it is missing', async () => {
    const config = structuredClone(validConfig) as { idp: { auth0: Record<string, unknown> } };
    delete config.idp.auth0.clientId;
    server.use(http.get('*/config.json', () => HttpResponse.json(config)));
    await expect(loadConfig()).rejects.toThrow(
      /^\/config\.json is invalid: idp\.auth0\.clientId: /,
    );
  });

  it('reports a network error', async () => {
    server.use(http.get('*/config.json', () => HttpResponse.error()));
    const error = await loadConfig().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ConfigError);
    expect((error as ConfigError).message).toMatch(/^\/config\.json could not be loaded: .+\.$/);
  });
});
