import { Providers } from './providers';

import type { AppConfig } from '@/config/schema';

export function App({ config }: { config: AppConfig }) {
  return <Providers config={config} />;
}
