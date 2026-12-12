import { validConfig } from './handlers';

describe('MSW test server', () => {
  it('answers /config.json with the valid config fixture', async () => {
    const response = await fetch('http://localhost/config.json');
    expect(response.ok).toBe(true);
    expect(await response.json()).toEqual(validConfig);
  });

  it('answers /backend/v0/hello with the welcome message', async () => {
    const response = await fetch('http://localhost:8000/backend/v0/hello');
    expect(await response.json()).toEqual({ message: 'Welcome to hello-software-testing' });
  });

  it('fails a request that has no handler', async () => {
    await expect(fetch('http://localhost:8000/backend/v0/unknown')).rejects.toThrow();
  });
});
