import { useQuery } from '@tanstack/react-query';

import { readMessage } from '@/api/readMessage';
import { useApiClient } from '@/api/useApiClient';

/** The message of the public `GET /backend/v0/hello`. No token is sent. */
export function useWelcomeMessage() {
  const api = useApiClient();
  return useQuery({
    queryKey: ['hello'],
    queryFn: async ({ signal }) =>
      readMessage(await api.get<unknown>('/backend/v0/hello', { signal })),
  });
}
