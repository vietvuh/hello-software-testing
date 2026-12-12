import { act } from '@testing-library/react';

import { createAppRouter } from './router';

describe('createAppRouter', () => {
  it('uses the hash and restores pages on back and forward', async () => {
    const router = createAppRouter();
    await act(() => router.navigate('/login'));
    expect(window.location.hash).toBe('#/login');
    expect(router.state.location.pathname).toBe('/login');
    await act(() => router.navigate('/profile'));
    expect(window.location.hash).toBe('#/profile');
    await act(() => router.navigate(-1));
    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/login');
    });
    expect(window.location.hash).toBe('#/login');
    await act(() => router.navigate(1));
    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/profile');
    });
    router.dispose();
  });
});
