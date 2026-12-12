import { useQuery } from '@tanstack/react-query';

import { API_ERROR_CODES, ApiError } from '@/api/ApiError';
import { useApiClient } from '@/api/useApiClient';

function hasMessage(body: unknown): body is { message: string } {
  if (typeof body !== 'object' || body === null) return false;
  const { message } = body as Record<string, unknown>;
  return typeof message === 'string' && message.trim() !== '';
}

/** The message of the public `GET /backend/v0/hello`. No token is sent. */
export function useWelcomeMessage() {
  const api = useApiClient();
  return useQuery({
    queryKey: ['hello'],
    queryFn: async ({ signal }) => {
      const body = await api.get<unknown>('/backend/v0/hello', { signal });
      // Without a usable message the answer is as wrong as a body that is not JSON.
      if (!hasMessage(body)) {
        throw new ApiError({
          status: 200,
          code: API_ERROR_CODES.invalid,
          message: 'The backend response had no message.',
        });
      }
      return body.message;
    },
  });
}
