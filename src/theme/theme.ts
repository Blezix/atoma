import type { ElementType } from 'react';
import { createTheme, type Theme, type ThemeOptions } from '@mui/material/styles';
// Adds `vars` and `colorSchemes` to the Theme type.
import type {} from '@mui/material/themeCssVarsAugmentation';
import { createColorSchemes, palettes, type AtomaColors } from './colors';
import { COLOR_MODE_ATTRIBUTE } from './constants';
import { motionPresets, type MotionPresets } from './motion';

export type AtomaThemeExtensions = {
  motion: MotionPresets;
};

export type AtomaTheme = Theme & AtomaThemeExtensions;

declare module '@mui/material/styles' {
  interface Theme extends AtomaThemeExtensions {}
  interface ThemeOptions {
    motion?: Partial<MotionPresets>;
  }
}

/**
 * MUI theme options merged over the atoma defaults. Colors go in `colorSchemes`:
 * a top-level `palette` would replace the whole light scheme.
 */
export type AtomaThemeOptions = Omit<ThemeOptions, 'palette' | 'cssVariables'>;

/** Gets `href`, so a router link that expects `to` needs a small adapter. */
export type LinkComponent = ElementType<{ href: string }>;

const baseOptions: ThemeOptions = {
  cssVariables: { cssVarPrefix: 'atoma', colorSchemeSelector: COLOR_MODE_ATTRIBUTE },
  colorSchemes: {
    light: { palette: palettes.light },
    dark: { palette: palettes.dark },
  },
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: 'var(--atoma-font-family, "IBM Plex Sans"), system-ui, sans-serif',
    fontWeightLight: 400,
    button: { textTransform: 'none' },
  },
  motion: motionPresets,
};

type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
  return value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;
}

// createTheme(a, b) merges `b` after the CSS variables are computed, so colors from `b`
// would miss their channels and contrast text. Merge the options first instead.
function mergeOptions<T extends object>(base: T, override: object): T {
  const merged = { ...base } as PlainObject;
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue;
    const current = merged[key];
    merged[key] = isPlainObject(current) && isPlainObject(value) ? mergeOptions(current, value) : value;
  }
  return merged as T;
}

export type AtomaThemeConfig = {
  colors?: AtomaColors;
  linkComponent?: LinkComponent;
  theme?: AtomaThemeOptions;
};

export function createAtomaTheme({ colors, linkComponent, theme }: AtomaThemeConfig = {}) {
  const options: ThemeOptions = {
    ...(colors && { colorSchemes: createColorSchemes(colors) }),
    ...(linkComponent && {
      components: {
        MuiButtonBase: { defaultProps: { LinkComponent: linkComponent } },
        MuiLink: { defaultProps: { component: linkComponent } },
      },
    }),
  };

  // `theme` goes last, so manual values win over the generated ones.
  return createTheme(mergeOptions(mergeOptions(baseOptions, options), theme ?? {})) as AtomaTheme;
}
