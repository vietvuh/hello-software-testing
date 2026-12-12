import type { ReactNode } from 'react';

import { ConfigContext } from './configContext';
import type { AppConfig } from './schema';

export function ConfigProvider({ config, children }: { config: AppConfig; children: ReactNode }) {
  return <ConfigContext.Provider value={config}>{children}</ConfigContext.Provider>;
}
