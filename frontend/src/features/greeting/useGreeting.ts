import { useAuth0 } from '@auth0/auth0-react';
import { useQuery } from '@tanstack/react-query';

import { asSessionError } from './sessionOver';

import { readMessage } from '@/api/readMessage';
import { useApiClient } from '@/api/useApiClient';

/** The message of the private `GET /backend/v0/greeting`. */
export function useGreeting() {
  const api = useApiClient();
  const { getAccessTokenSilently, user } = useAuth0();
  return useQuery({
    // The user, never the token: query keys are kept and shown by developer tools.
    queryKey: ['greeting', user?.sub],
    queryFn: async ({ signal }) => {
      const token = await getAccessTokenSilently().catch((error: unknown) => {
        throw asSessionError(error);
      });
      return readMessage(await api.get<unknown>('/backend/v0/greeting', { token, signal }));
    },
  });
}
