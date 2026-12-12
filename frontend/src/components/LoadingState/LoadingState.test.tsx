import { render, screen } from '@testing-library/react';

import { LoadingState } from './LoadingState';

describe('LoadingState', () => {
  it('is a status named "Loading content"', () => {
    render(<LoadingState />);
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
  });
});
