import { API_ERROR_CODES, ApiError } from './ApiError';

export interface GetOptions {
  token?: string;
  signal?: AbortSignal;
}

export interface ApiClient {
  get<T>(path: string, options?: GetOptions): Promise<T>;
}

interface BackendErrorBody {
  'error-code': string;
  'error-message': string;
}

/** Joins a base URL and a path with exactly one slash between them. */
export function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
}

function isBackendErrorBody(value: unknown): value is BackendErrorBody {
  if (typeof value !== 'object' || value === null) return false;
  const body = value as Record<string, unknown>;
  return typeof body['error-code'] === 'string' && typeof body['error-message'] === 'string';
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

function tryParseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

export function createApiClient(
  backendUrl: string,
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): ApiClient {
  return {
    async get<T>(path: string, { token, signal }: GetOptions = {}): Promise<T> {
      const headers: Record<string, string> = { Accept: 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      let response: Response;
      try {
        response = await fetchImpl(joinUrl(backendUrl, path), { headers, signal });
      } catch (error) {
        if (signal?.aborted || isAbortError(error)) throw error;
        throw new ApiError({
          code: API_ERROR_CODES.network,
          message: 'The backend is unreachable.',
        });
      }

      const text = await response.text();
      const parsed = tryParseJson(text);

      if (!response.ok) {
        if (parsed.ok && isBackendErrorBody(parsed.value)) {
          throw new ApiError({
            status: response.status,
            code: parsed.value['error-code'],
            message: parsed.value['error-message'],
          });
        }
        throw new ApiError({
          status: response.status,
          code: API_ERROR_CODES.unexpected,
          message: `The backend answered with an unexpected response (HTTP ${String(response.status)}).`,
        });
      }

      if (!parsed.ok) {
        throw new ApiError({
          status: response.status,
          code: API_ERROR_CODES.invalid,
          message: 'The backend response was not valid JSON.',
        });
      }
      return parsed.value as T;
    },
  };
}
