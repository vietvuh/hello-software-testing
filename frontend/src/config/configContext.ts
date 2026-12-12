import { createContext } from 'react';

import type { AppConfig } from './schema';

export const ConfigContext = createContext<AppConfig | null>(null);
