import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';

import { ConfigError } from '@/config/ConfigError';
import { ConfigErrorScreen } from '@/config/ConfigErrorScreen';
import { loadConfig } from '@/config/loadConfig';

export async function start(rootEl: HTMLElement): Promise<void> {
  const root = createRoot(rootEl);
  try {
    const config = await loadConfig();
    root.render(
      <StrictMode>
        <App config={config} />
      </StrictMode>,
    );
  } catch (error) {
    const message =
      error instanceof ConfigError ? error.message : 'The configuration could not be loaded.';
    root.render(<ConfigErrorScreen message={message} />);
  }
}
