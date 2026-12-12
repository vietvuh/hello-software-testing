import { useContext } from 'react';

import { ConfigContext } from './configContext';
import type { AppConfig } from './schema';

export function useConfig(): AppConfig {
  const config = useContext(ConfigContext);
  if (!config) {
    throw new Error('useConfig must be used inside ConfigProvider');
  }
  return config;
}
