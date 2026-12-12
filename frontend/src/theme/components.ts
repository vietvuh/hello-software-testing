import type { Components, Theme } from '@mui/material/styles';

import { darkColors, lightColors, radii } from './tokens';

/** Material 3 component overrides. Colors come from the tokens for the active scheme. */
export const components: Components<Theme> = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: radii.full,
        textTransform: 'none',
      },
      // Outlined button
      outlined: ({ theme }) => ({
        borderColor: lightColors.outline,
        ...theme.applyStyles('dark', { borderColor: darkColors.outline }),
      }),
    },
    variants: [
      // Filled button
      {
        props: { variant: 'contained', color: 'primary' },
        style: ({ theme }) => ({
          backgroundColor: lightColors.primary,
          color: lightColors.onPrimary,
          ...theme.applyStyles('dark', {
            backgroundColor: darkColors.primary,
            color: darkColors.onPrimary,
          }),
        }),
      },
      // Tonal button (filled tonal in Material 3)
      {
        props: { variant: 'contained', color: 'secondary' },
        style: ({ theme }) => ({
          backgroundColor: lightColors.secondaryContainer,
          color: lightColors.onSecondaryContainer,
          ...theme.applyStyles('dark', {
            backgroundColor: darkColors.secondaryContainer,
            color: darkColors.onSecondaryContainer,
          }),
        }),
      },
    ],
  },
  MuiCard: {
    defaultProps: { elevation: 1 },
    styleOverrides: {
      root: ({ theme }) => ({
        borderRadius: radii.medium,
        backgroundColor: lightColors.surfaceVariant,
        color: lightColors.onSurfaceVariant,
        ...theme.applyStyles('dark', {
          backgroundColor: darkColors.surfaceVariant,
          color: darkColors.onSurfaceVariant,
        }),
      }),
    },
  },
  // Material 3 small top app bar: flat, surface colored
  MuiAppBar: {
    defaultProps: { elevation: 0 },
    styleOverrides: {
      root: ({ theme }) => ({
        backgroundColor: lightColors.surface,
        color: lightColors.onSurface,
        ...theme.applyStyles('dark', {
          backgroundColor: darkColors.surface,
          color: darkColors.onSurface,
        }),
      }),
    },
  },
};
