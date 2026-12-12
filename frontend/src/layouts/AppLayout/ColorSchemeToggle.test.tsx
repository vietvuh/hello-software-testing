import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ColorSchemeToggle } from './ColorSchemeToggle';

import { AppThemeProvider } from '@/theme/AppThemeProvider';
import { setSystemColorScheme } from '@/test/matchMedia';

function renderToggle() {
  return render(
    <AppThemeProvider>
      <ColorSchemeToggle />
    </AppThemeProvider>,
  );
}

describe('ColorSchemeToggle', () => {
  it('offers the dark theme when the system scheme is light', async () => {
    renderToggle();
    expect(await screen.findByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  });

  it('offers the light theme when the system scheme is dark', async () => {
    setSystemColorScheme('dark');
    renderToggle();
    expect(await screen.findByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  });

  it('switches the scheme and label on click', async () => {
    renderToggle();
    await userEvent.click(await screen.findByRole('button', { name: 'Switch to dark theme' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Switch to light theme' }));
    expect(await screen.findByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  });

  it('switches with the keyboard (Tab, Enter and Space)', async () => {
    renderToggle();
    await screen.findByRole('button', { name: 'Switch to dark theme' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(await screen.findByRole('button', { name: 'Switch to light theme' })).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(await screen.findByRole('button', { name: 'Switch to dark theme' })).toHaveFocus();
  });

  it('writes nothing to storage or cookies', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    renderToggle();
    await userEvent.click(await screen.findByRole('button', { name: 'Switch to dark theme' }));
    await screen.findByRole('button', { name: 'Switch to light theme' });
    expect(setItem).not.toHaveBeenCalled();
    expect(localStorage).toHaveLength(0);
    expect(sessionStorage).toHaveLength(0);
    expect(document.cookie).toBe('');
  });
});
