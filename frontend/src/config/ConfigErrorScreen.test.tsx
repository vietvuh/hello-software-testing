import { render, screen } from '@testing-library/react';

import { ConfigErrorScreen } from './ConfigErrorScreen';

describe('ConfigErrorScreen', () => {
  it('shows the heading and message in an alert', () => {
    render(<ConfigErrorScreen message="boom" />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Configuration error' })).toBeInTheDocument();
    expect(screen.getByText('boom')).toBeInTheDocument();
  });
});
