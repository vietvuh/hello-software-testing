/** Seed color the Material 3 color roles below were generated from (Material Theme Builder). */
export const seedColor = '#6750A4'; // Material 3 baseline purple

export interface ColorRoles {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
}

export const lightColors: ColorRoles = {
  primary: '#6750A4',
  onPrimary: '#FFFFFF',
  primaryContainer: '#EADDFF',
  onPrimaryContainer: '#21005D',
  secondary: '#625B71',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#E8DEF8',
  onSecondaryContainer: '#1D192B',
  tertiary: '#7D5260',
  onTertiary: '#FFFFFF',
  error: '#B3261E',
  onError: '#FFFFFF',
  errorContainer: '#F9DEDC',
  onErrorContainer: '#410E0B',
  surface: '#FEF7FF',
  onSurface: '#1D1B20',
  surfaceVariant: '#E7E0EC',
  onSurfaceVariant: '#49454F',
  outline: '#79747E',
  outlineVariant: '#CAC4D0',
};

export const darkColors: ColorRoles = {
  primary: '#D0BCFF',
  onPrimary: '#381E72',
  primaryContainer: '#4F378B',
  onPrimaryContainer: '#EADDFF',
  secondary: '#CCC2DC',
  onSecondary: '#332D41',
  secondaryContainer: '#4A4458',
  onSecondaryContainer: '#E8DEF8',
  tertiary: '#EFB8C8',
  onTertiary: '#492532',
  error: '#F2B8B5',
  onError: '#601410',
  errorContainer: '#8C1D18',
  onErrorContainer: '#F9DEDC',
  surface: '#141218',
  onSurface: '#E6E0E9',
  surfaceVariant: '#49454F',
  onSurfaceVariant: '#CAC4D0',
  outline: '#938F99',
  outlineVariant: '#49454F',
};

export interface TypeStyle {
  /** Font size in px. */
  size: number;
  weight: number;
  /** Line height in px. */
  lineHeight: number;
  /** Letter spacing in px. */
  letterSpacing: number;
}

/** Material 3 type scale. */
export const typeScale = {
  displayLarge: { size: 57, weight: 400, lineHeight: 64, letterSpacing: -0.25 },
  displayMedium: { size: 45, weight: 400, lineHeight: 52, letterSpacing: 0 },
  displaySmall: { size: 36, weight: 400, lineHeight: 44, letterSpacing: 0 },
  headlineLarge: { size: 32, weight: 400, lineHeight: 40, letterSpacing: 0 },
  headlineMedium: { size: 28, weight: 400, lineHeight: 36, letterSpacing: 0 },
  headlineSmall: { size: 24, weight: 400, lineHeight: 32, letterSpacing: 0 },
  titleLarge: { size: 22, weight: 400, lineHeight: 28, letterSpacing: 0 },
  titleMedium: { size: 16, weight: 500, lineHeight: 24, letterSpacing: 0.15 },
  titleSmall: { size: 14, weight: 500, lineHeight: 20, letterSpacing: 0.1 },
  labelLarge: { size: 14, weight: 500, lineHeight: 20, letterSpacing: 0.1 },
  labelMedium: { size: 12, weight: 500, lineHeight: 16, letterSpacing: 0.5 },
  labelSmall: { size: 11, weight: 500, lineHeight: 16, letterSpacing: 0.5 },
  bodyLarge: { size: 16, weight: 400, lineHeight: 24, letterSpacing: 0.5 },
  bodyMedium: { size: 14, weight: 400, lineHeight: 20, letterSpacing: 0.25 },
  bodySmall: { size: 12, weight: 400, lineHeight: 16, letterSpacing: 0.4 },
} satisfies Record<string, TypeStyle>;

/** Material 3 corner radii in px. */
export const radii = {
  none: 0,
  extraSmall: 4,
  small: 8,
  medium: 12,
  large: 16,
  extraLarge: 28,
  full: 9999,
} as const;
