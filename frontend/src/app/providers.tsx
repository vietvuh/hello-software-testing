import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-router/dom';

import { createAppRouter } from './router';

import { createQueryClient } from '@/api/queryClient';
import { AuthProvider } from '@/auth/AuthProvider';
import { ConfigProvider } from '@/config/ConfigContext';
import type { AppConfig } from '@/config/schema';
import { AppThemeProvider } from '@/theme/AppThemeProvider';

export function Providers({ config }: { config: AppConfig }) {
  // useState initializers keep one client and one router for the component lifetime.
  const [queryClient] = useState(createQueryClient);
  const [router] = useState(createAppRouter);
  return (
    <ConfigProvider config={config}>
      <AppThemeProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
          </QueryClientProvider>
        </AuthProvider>
      </AppThemeProvider>
    </ConfigProvider>
  );
}
