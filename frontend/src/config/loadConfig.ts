import { ConfigError } from './ConfigError';
import { configSchema, type AppConfig } from './schema';

const reason = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export async function loadConfig(fetchImpl: typeof fetch = fetch): Promise<AppConfig> {
  let response: Response;
  try {
    response = await fetchImpl('/config.json', { cache: 'no-store' });
  } catch (error) {
    throw new ConfigError(`/config.json could not be loaded: ${reason(error)}.`, { cause: error });
  }

  if (response.status === 404) {
    throw new ConfigError(
      '/config.json was not found (404). Copy public/config.json.tmp to public/config.json.',
    );
  }
  if (!response.ok) {
    throw new ConfigError(`/config.json could not be loaded (HTTP ${String(response.status)}).`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    throw new ConfigError('/config.json is not valid JSON.', { cause: error });
  }

  const result = configSchema.safeParse(body);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new ConfigError(`/config.json is invalid: ${details}`, { cause: result.error });
  }
  return result.data;
}
