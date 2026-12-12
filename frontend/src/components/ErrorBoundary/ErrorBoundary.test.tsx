import { render, screen } from '@testing-library/react';

import { ErrorBoundary } from './ErrorBoundary';

import { AppThemeProvider } from '@/theme/AppThemeProvider';

function Boom(): never {
  throw new Error('secret failure');
}

function renderBoundary(child: React.ReactNode) {
  return render(
    <AppThemeProvider>
      <ErrorBoundary>{child}</ErrorBoundary>
    </AppThemeProvider>,
  );
}

describe('ErrorBoundary', () => {
  it('renders its children', () => {
    renderBoundary(<p>fine</p>);
    expect(screen.getByText('fine')).toBeInTheDocument();
  });

  it('shows an alert without the error text and logs the error', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    renderBoundary(<Boom />);
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.queryByText(/secret failure/)).not.toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
  });
});
