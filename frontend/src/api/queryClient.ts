import { QueryClient } from '@tanstack/react-query';

import { ApiError } from './ApiError';

export const MAX_RETRIES = 2;

/** No retry for 4xx; network and 5xx errors retry at most MAX_RETRIES times. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (
    error instanceof ApiError &&
    error.status !== undefined &&
    error.status >= 400 &&
    error.status <= 499
  ) {
    return false;
  }
  return failureCount < MAX_RETRIES;
}

/** Creates a fresh client; Providers keep one for the app lifetime. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
    },
  });
}
