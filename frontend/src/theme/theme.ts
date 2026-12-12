import { createTheme } from '@mui/material/styles';
import type { PaletteOptions, TypographyVariantsOptions } from '@mui/material/styles';

import { components } from './components';
import { darkColors, lightColors, radii, typeScale } from './tokens';
import type { ColorRoles, TypeStyle } from './tokens';

export function toPalette(roles: ColorRoles): PaletteOptions {
  return {
    primary: { main: roles.primary, contrastText: roles.onPrimary },
    secondary: { main: roles.secondary, contrastText: roles.onSecondary },
    error: { main: roles.error, contrastText: roles.onError },
    background: { default: roles.surface, paper: roles.surface },
    text: { primary: roles.onSurface, secondary: roles.onSurfaceVariant },
    divider: roles.outlineVariant,
  };
}

function toStyle(style: TypeStyle) {
  return {
    fontSize: `${String(style.size / 16)}rem`,
    fontWeight: style.weight,
    lineHeight: style.lineHeight / style.size,
    letterSpacing: `${String(style.letterSpacing / style.size)}em`,
  };
}

export function toTypography(scale: typeof typeScale): TypographyVariantsOptions {
  return {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: toStyle(scale.displayLarge),
    h2: toStyle(scale.displayMedium),
    h3: toStyle(scale.displaySmall),
    h4: toStyle(scale.headlineMedium),
    h5: toStyle(scale.headlineSmall),
    h6: toStyle(scale.titleLarge),
    subtitle1: toStyle(scale.titleMedium),
    subtitle2: toStyle(scale.titleSmall),
    body1: toStyle(scale.bodyLarge),
    body2: toStyle(scale.bodyMedium),
    button: toStyle(scale.labelLarge),
    caption: toStyle(scale.bodySmall),
    overline: toStyle(scale.labelSmall),
  };
}

export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: { palette: toPalette(lightColors) },
    dark: { palette: toPalette(darkColors) },
  },
  typography: toTypography(typeScale),
  shape: { borderRadius: radii.medium },
  components,
});
