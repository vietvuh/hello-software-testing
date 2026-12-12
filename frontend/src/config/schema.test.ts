import template from '../../public/config.json.tmp?raw';
import { validConfig } from '../test/mocks/handlers';

import { configSchema } from './schema';

const clone = (): Record<string, unknown> => structuredClone(validConfig);

describe('configSchema', () => {
  it('accepts a valid config', () => {
    expect(configSchema.parse(validConfig)).toEqual(validConfig);
  });

  it('rejects a missing backendUrl', () => {
    const config = clone();
    delete config.backendUrl;
    const result = configSchema.safeParse(config);
    expect(result.error?.issues[0]?.path).toEqual(['backendUrl']);
  });

  it('rejects a backendUrl that is not a URL', () => {
    const result = configSchema.safeParse({ ...validConfig, backendUrl: 'not a url' });
    expect(result.error?.issues[0]?.path).toEqual(['backendUrl']);
  });

  it('rejects a missing idp.auth0.clientId', () => {
    const config = structuredClone(validConfig) as { idp: { auth0: Record<string, unknown> } };
    delete config.idp.auth0.clientId;
    const result = configSchema.safeParse(config);
    expect(result.error?.issues[0]?.path).toEqual(['idp', 'auth0', 'clientId']);
  });

  it('trims trailing slashes from backendUrl', () => {
    const parsed = configSchema.parse({ ...validConfig, backendUrl: 'http://localhost:8000//' });
    expect(parsed.backendUrl).toBe('http://localhost:8000');
  });

  it('parses the committed template public/config.json.tmp', () => {
    expect(configSchema.safeParse(JSON.parse(template)).success).toBe(true);
  });
});
