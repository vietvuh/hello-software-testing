import { useMemo } from 'react';

import { createApiClient, type ApiClient } from './client';

import { useConfig } from '@/config/useConfig';

/** Returns an API client for the configured backend URL, stable across renders. */
export function useApiClient(): ApiClient {
  const { backendUrl } = useConfig();
  return useMemo(() => createApiClient(backendUrl), [backendUrl]);
}
