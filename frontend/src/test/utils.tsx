import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { AuthStubProvider, type AuthStubValue } from './authStub';
import { validConfig } from './mocks/handlers';

import { createQueryClient } from '@/api/queryClient';
import { routes } from '@/app/router';
import { ConfigProvider } from '@/config/ConfigContext';
import type { AppConfig } from '@/config/schema';
import { AppThemeProvider } from '@/theme/AppThemeProvider';

export interface RenderOptions {
  config?: AppConfig;
  route?: string;
  /** Render the real route tree and ignore `ui`. */
  fullApp?: boolean;
  auth?: AuthStubValue;
}

// Providers, outermost first: Config, Theme, Auth stub, Query client, router.
export function renderWithProviders(
  ui: ReactElement,
  { config = validConfig, route = '/', fullApp = false, auth }: RenderOptions = {},
): RenderResult & { queryClient: QueryClient } {
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({
    ...queryClient.getDefaultOptions(),
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  });
  const content = fullApp ? (
    <RouterProvider router={createMemoryRouter(routes, { initialEntries: [route] })} />
  ) : (
    <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
  );
  const result = render(
    <ConfigProvider config={config}>
      <AppThemeProvider>
        <AuthStubProvider value={auth}>
          <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>
        </AuthStubProvider>
      </AppThemeProvider>
    </ConfigProvider>,
  );
  return { ...result, queryClient };
}
