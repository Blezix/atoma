import type { ElementType } from 'react';
import { createTheme, type Theme, type ThemeOptions } from '@mui/material/styles';
// Adds `vars` and `colorSchemes` to the Theme type.
import type {} from '@mui/material/themeCssVarsAugmentation';
import {
  addColorRoles,
  createPalette,
  palettes,
  type AtomaColors,
  type ColorRoles,
  type Scheme,
} from './colors';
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
  interface PaletteColor extends ColorRoles {}
  interface SimplePaletteColorOptions extends Partial<ColorRoles> {}
  interface Palette {
    accent: Palette['primary'];
  }
  interface PaletteOptions {
    accent?: PaletteOptions['primary'];
  }
}

/**
 * MUI theme options merged over the atoma defaults. Colors go in `colorSchemes`:
 * a top-level `palette` would replace the whole light scheme.
 */
export type AtomaThemeOptions = Omit<ThemeOptions, 'palette' | 'cssVariables'>;

/** Gets `href`, so a router link that expects `to` needs a small adapter. */
export type LinkComponent = ElementType<{ href: string }>;

const paletteColors = ['primary', 'secondary', 'success', 'warning', 'error', 'info'] as const;
const textColor = (color: string) => `var(--atoma-palette-${color}-text)`;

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
  // MUI colors links and buttons without a fill with `main`, which can be too light to read.
  components: {
    MuiLink: {
      variants: paletteColors.map((color) => ({
        props: { color },
        style: { color: textColor(color) },
      })),
    },
    MuiButton: {
      variants: paletteColors.map((color) => ({
        props: { color },
        style: {
          '--variant-textColor': textColor(color),
          '--variant-outlinedColor': textColor(color),
        },
      })),
    },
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

function withColorRoles(options: ThemeOptions): ThemeOptions {
  const colorSchemes = { ...options.colorSchemes };
  for (const name of ['light', 'dark'] satisfies Scheme[]) {
    const scheme = colorSchemes[name];
    if (typeof scheme === 'object' && scheme.palette) {
      colorSchemes[name] = { ...scheme, palette: addColorRoles(scheme.palette, name) };
    }
  }
  return { ...options, colorSchemes };
}

export type AtomaThemeConfig = {
  colors?: AtomaColors;
  linkComponent?: LinkComponent;
  theme?: AtomaThemeOptions;
};

export function createAtomaTheme({ colors, linkComponent, theme }: AtomaThemeConfig = {}) {
  const options: ThemeOptions = {
    ...(colors && {
      colorSchemes: {
        light: { palette: createPalette(colors, 'light') },
        dark: { palette: createPalette(colors, 'dark') },
      },
    }),
    ...(linkComponent && {
      components: {
        MuiButtonBase: { defaultProps: { LinkComponent: linkComponent } },
        MuiLink: { defaultProps: { component: linkComponent } },
      },
    }),
  };

  // `theme` goes last, so manual values win over the generated ones.
  const merged = mergeOptions(mergeOptions(baseOptions, options), theme ?? {});
  return createTheme(withColorRoles(merged)) as AtomaTheme;
}
