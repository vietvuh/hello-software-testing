import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';

import { useApiClient } from './useApiClient';

import { ConfigProvider } from '@/config/ConfigContext';
import { validConfig } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';

function wrapper({ children }: { children: ReactNode }) {
  return <ConfigProvider config={validConfig}>{children}</ConfigProvider>;
}

describe('useApiClient', () => {
  it('returns a stable client that calls the configured backend', async () => {
    server.use(
      http.get('http://localhost:8000/backend/v0/hello', () =>
        HttpResponse.json({ message: 'hi' }),
      ),
    );
    const { result, rerender } = renderHook(() => useApiClient(), { wrapper });
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
    await waitFor(async () => {
      expect(await result.current.get('/backend/v0/hello')).toEqual({ message: 'hi' });
    });
  });
});
