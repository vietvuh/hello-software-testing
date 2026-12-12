import AppBar from '@mui/material/AppBar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import { useColorScheme } from '@mui/material/styles';
import { act, render, screen } from '@testing-library/react';
import { createElement } from 'react';

import { AppThemeProvider } from './AppThemeProvider';
import { theme } from './theme';
import { darkColors, lightColors, seedColor } from './tokens';
import type { ColorRoles } from './tokens';

import { setSystemColorScheme } from '@/test/matchMedia';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(a: string, b: string): number {
  const hi = Math.max(luminance(a), luminance(b));
  const lo = Math.min(luminance(a), luminance(b));
  return (hi + 0.05) / (lo + 0.05);
}

const pairs: [string, keyof ColorRoles, keyof ColorRoles][] = [
  ['onPrimary on primary', 'onPrimary', 'primary'],
  ['onSurface on surface', 'onSurface', 'surface'],
  ['onError on error', 'onError', 'error'],
];

describe('color tokens', () => {
  describe.each([
    ['light', lightColors],
    ['dark', darkColors],
  ] as const)('%s scheme', (_name, colors) => {
    it.each(pairs)('%s has contrast ratio >= 4.5', (_label, fg, bg) => {
      expect(contrast(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
    });
  });

  it('names the seed color', () => {
    expect(seedColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
});

describe('theme', () => {
  it('has light and dark schemes and css variables', () => {
    const t = theme as unknown as {
      colorSchemes: Record<string, unknown>;
      vars: unknown;
    };
    expect(t.colorSchemes.light).toBeDefined();
    expect(t.colorSchemes.dark).toBeDefined();
    // `vars` is only set when createTheme was called with `cssVariables`.
    expect(t.vars).toBeTruthy();
  });
});

function Probe() {
  const { colorScheme } = useColorScheme();
  return createElement('p', null, `scheme:${colorScheme ?? 'none'}`);
}

describe('AppThemeProvider', () => {
  it.each(['light', 'dark'] as const)('follows the system scheme (%s)', (scheme) => {
    setSystemColorScheme(scheme);
    render(createElement(AppThemeProvider, null, createElement(Probe)));
    expect(screen.getByText(`scheme:${scheme}`)).toBeInTheDocument();
  });

  it('follows a system scheme change', () => {
    render(createElement(AppThemeProvider, null, createElement(Probe)));
    expect(screen.getByText('scheme:light')).toBeInTheDocument();
    act(() => {
      setSystemColorScheme('dark');
    });
    expect(screen.getByText('scheme:dark')).toBeInTheDocument();
  });

  it('writes nothing to localStorage, sessionStorage or document.cookie', () => {
    localStorage.clear();
    sessionStorage.clear();
    const before = document.cookie;
    setSystemColorScheme('dark');
    render(createElement(AppThemeProvider, null, createElement(Probe)));
    expect(localStorage).toHaveLength(0);
    expect(sessionStorage).toHaveLength(0);
    expect(document.cookie).toBe(before);
  });
});

describe('component overrides', () => {
  it('render buttons, card and app bar with the theme', () => {
    render(
      createElement(
        AppThemeProvider,
        null,
        createElement(AppBar, null, 'Bar'),
        createElement(Card, null, 'Card'),
        createElement(Button, { variant: 'contained' }, 'Filled'),
        createElement(Button, { variant: 'contained', color: 'secondary' }, 'Tonal'),
        createElement(Button, { variant: 'outlined' }, 'Outlined'),
      ),
    );
    expect(screen.getByRole('button', { name: 'Tonal' })).toBeInTheDocument();
  });
});
