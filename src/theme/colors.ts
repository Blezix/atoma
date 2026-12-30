import { alpha, getContrastRatio, type PaletteOptions } from '@mui/material/styles';
import { fromOklch, toOklch } from './oklch';

export type Scheme = 'light' | 'dark';

/**
 * Hex, or `rgb()` / `hsl()` with commas. One color is adapted to both modes,
 * separate `light` and `dark` colors are used as given.
 */
export type ColorValue = string | Record<Scheme, string>;

export type AtomaColors = {
  /** Page background. Surfaces, borders and text colors are derived from it. */
  background?: ColorValue;
  /** Main actions, links and selection. */
  primary?: ColorValue;
  /** Quieter actions. */
  secondary?: ColorValue;
  /** Highlights. Falls back to `primary`. */
  accent?: ColorValue;
};

export type ColorRoles = {
  /** The color as text on the page or a surface. `main` alone may be unreadable there. */
  text: string;
  /** Subtle fill. */
  soft: string;
  /** Text on `soft`. */
  softText: string;
  border: string;
};

const MIN_CONTRAST = 4.5;
const NEUTRAL_CHROMA = 0.03;
const colorKeys = [
  'primary',
  'secondary',
  'accent',
  'success',
  'warning',
  'error',
  'info',
] as const;

export const palettes = {
  light: {
    contrastThreshold: MIN_CONTRAST,
    primary: { main: '#18181B' },
    secondary: { main: '#52525B' },
    accent: { main: '#18181B' },
    success: { main: '#15803D' },
    warning: { main: '#B45309' },
    error: { main: '#DC2626' },
    info: { main: '#2563EB' },
    background: { default: '#FAFAFA', paper: '#FFFFFF' },
    text: { primary: '#18181B', secondary: '#5F5F68' },
    divider: '#E4E4E7',
  },
  dark: {
    contrastThreshold: MIN_CONTRAST,
    primary: { main: '#FAFAFA' },
    secondary: { main: '#A1A1AA' },
    accent: { main: '#FAFAFA' },
    success: { main: '#4ADE80' },
    warning: { main: '#FBBF24' },
    error: { main: '#F87171' },
    info: { main: '#60A5FA' },
    background: { default: '#111113', paper: '#18181B' },
    text: { primary: '#FAFAFA', secondary: '#A1A1AA' },
    divider: '#2E2E33',
  },
};

function resolveBackground(background: ColorValue, scheme: Scheme) {
  if (typeof background === 'object') return background[scheme];

  const { l, c, h } = toOklch(background);
  const ownScheme = l < 0.5 ? 'dark' : 'light';
  if (scheme === ownScheme) return background;

  // The other mode keeps only the tint.
  const { l: defaultLightness } = toOklch(palettes[scheme].background.default);
  return fromOklch({ l: defaultLightness, c: Math.min(c, 0.025), h });
}

function resolveMain(color: ColorValue, scheme: Scheme) {
  if (typeof color === 'object') return color[scheme];
  if (scheme === 'light') return color;

  const { l, c, h } = toOklch(color);
  if (c < NEUTRAL_CHROMA) return fromOklch({ l: 0.95, c, h });
  return l < 0.62 ? fromOklch({ l: 0.7, c: Math.min(c * 1.05, 0.22), h }) : color;
}

function createNeutrals(background: string, scheme: Scheme) {
  const { l, c, h } = toOklch(background);
  const chroma = Math.min(c, 0.025);
  const neutral = (lightness: number, amount = 1) =>
    fromOklch({ l: lightness, c: chroma * amount, h });

  if (scheme === 'dark') {
    return {
      background: { default: background, paper: neutral(l + 0.045) },
      text: { primary: neutral(0.97, 0.5), secondary: neutral(0.77) },
      divider: neutral(l + 0.11),
    };
  }

  return {
    background: {
      default: background,
      paper: l > 0.97 ? '#FFFFFF' : neutral(Math.min(0.997, l + 0.035), 0.4),
    },
    text: { primary: neutral(0.2, 1.2), secondary: neutral(0.44) },
    divider: neutral(l - 0.085, 1.2),
  };
}

export function createPalette(colors: AtomaColors, scheme: Scheme): PaletteOptions {
  const { background, primary, secondary, accent = primary } = colors;

  return {
    ...(background && createNeutrals(resolveBackground(background, scheme), scheme)),
    ...(primary && { primary: { main: resolveMain(primary, scheme) } }),
    ...(secondary && { secondary: { main: resolveMain(secondary, scheme) } }),
    ...(accent && { accent: { main: resolveMain(accent, scheme) } }),
  };
}

function createRoles(main: string, surfaces: string[], scheme: Scheme) {
  const { l, c, h } = toOklch(main);
  const dark = scheme === 'dark';
  const neutral = c < NEUTRAL_CHROMA;
  const whiteText = getContrastRatio(main, '#FFFFFF') >= getContrastRatio(main, '#0B0B0D');
  const readable = surfaces.every((surface) => getContrastRatio(main, surface) >= MIN_CONTRAST);

  const softText = dark
    ? fromOklch({ l: neutral ? 0.92 : 0.84, c: Math.min(c, 0.13), h })
    : fromOklch({ l: Math.min(l, 0.44), c, h });
  const hoverLightness = dark ? l + (l > 0.9 ? -0.08 : 0.06) : Math.max(l - 0.07, 0.08);

  return {
    contrastText: whiteText ? '#FFFFFF' : '#0B0B0D',
    // MUI uses `dark` as the hover color in both modes.
    dark: fromOklch({ l: hoverLightness, c, h }),
    text: readable ? main : softText,
    soft: dark
      ? alpha(main, neutral ? 0.1 : 0.16)
      : fromOklch({ l: 0.955, c: Math.min(c * 0.32, 0.04), h }),
    softText,
    border: dark ? alpha(main, 0.34) : fromOklch({ l: 0.86, c: Math.min(c * 0.5, 0.08), h }),
  };
}

/** Shades of a single color from outside the theme, such as a status color from a database. */
export function createTone(color: string, scheme: Scheme) {
  const { l, c, h } = toOklch(color);
  if (Number.isNaN(l)) throw new Error(`Unknown color: ${color}`);
  // Keeps the color visible on the page: not too dark in dark mode, not white in light mode.
  const lightness = scheme === 'dark' ? Math.max(l, 0.62) : Math.min(l, 0.88);
  const main = lightness === l ? color : fromOklch({ l: lightness, c, h });
  const { soft, softText } = createRoles(main, [], scheme);
  return { main, soft, softText };
}

/** Fills in the shades missing from each color, so it also covers colors set by hand in `theme`. */
export function addColorRoles(palette: PaletteOptions, scheme: Scheme): PaletteOptions {
  const { background } = { ...palettes[scheme], ...palette };
  const surfaces = [background?.default, background?.paper].filter((color) => color !== undefined);

  const result = { ...palette };
  for (const key of colorKeys) {
    const color = palette[key];
    if (color && 'main' in color && color.main) {
      result[key] = { ...createRoles(color.main, surfaces, scheme), ...color };
    }
  }
  return result;
}
