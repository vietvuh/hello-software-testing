import { render, screen } from '@testing-library/react';

import { ConfigProvider } from './ConfigContext';
import { useConfig } from './useConfig';

import { validConfig } from '@/test/mocks/handlers';

function Show() {
  return <p>{useConfig().backendUrl}</p>;
}

describe('ConfigProvider', () => {
  it('gives the config to useConfig()', () => {
    render(
      <ConfigProvider config={validConfig}>
        <Show />
      </ConfigProvider>,
    );
    expect(screen.getByText(validConfig.backendUrl)).toBeInTheDocument();
  });

  it('makes useConfig() throw outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Show />)).toThrow('useConfig must be used inside ConfigProvider');
  });
});
