import {
  darken,
  decomposeColor,
  getContrastRatio,
  hslToRgb,
  lighten,
  type ColorSystemOptions,
} from '@mui/material/styles';

type Scheme = 'light' | 'dark';

/** Hex, or `rgb()` / `hsl()` with commas. One color for both modes, or one for each. */
export type ColorValue = string | Record<Scheme, string>;

export type AtomaColors = {
  /**
   * Buttons, links and selection. A single color is lightened or darkened where it would be
   * unreadable, separate `light` and `dark` colors are used as given.
   */
  accent?: ColorValue;
  /** Tint of the grays: backgrounds, borders and text. Its lightness is ignored. */
  base?: ColorValue;
};

const MIN_CONTRAST = 4.5;
const MAX_TINT = 0.3;

export const palettes = {
  light: {
    contrastThreshold: MIN_CONTRAST,
    primary: { main: '#18181B' },
    secondary: { main: '#52525B' },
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
    success: { main: '#4ADE80' },
    warning: { main: '#FBBF24' },
    error: { main: '#F87171' },
    info: { main: '#60A5FA' },
    background: { default: '#111113', paper: '#18181B' },
    text: { primary: '#FAFAFA', secondary: '#A1A1AA' },
    divider: '#2E2E33',
  },
};

function toHsl(color: string) {
  const { type, values } = decomposeColor(color);
  if (type.startsWith('hsl')) {
    return { hue: values[0], saturation: values[1] / 100, lightness: values[2] / 100 };
  }

  const [r, g, b] = values.map((value) => value / 255);
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  const lightness = max - delta / 2;
  if (delta === 0) return { hue: 0, saturation: 0, lightness };

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue = (r - g) / delta + 4;
  if (max === r) hue = (g - b) / delta;
  else if (max === g) hue = (b - r) / delta + 2;
  return { hue: (hue * 60 + 360) % 360, saturation, lightness };
}

function tint(neutral: string, base: string) {
  const { hue, saturation } = toHsl(base);
  const { lightness } = toHsl(neutral);
  return hslToRgb(`hsl(${hue}, ${Math.min(saturation, MAX_TINT) * 100}%, ${lightness * 100}%)`);
}

function ensureContrast(color: string, surfaces: string[], scheme: Scheme) {
  const adjust = scheme === 'dark' ? lighten : darken;
  let result = color;
  for (let amount = 0.025; amount <= 1; amount += 0.025) {
    if (surfaces.every((surface) => getContrastRatio(result, surface) >= MIN_CONTRAST)) break;
    result = adjust(color, amount);
  }
  return result;
}

function createColorScheme({ accent, base }: AtomaColors, scheme: Scheme): ColorSystemOptions {
  const { background, text, secondary, divider } = palettes[scheme];
  const baseColor = typeof base === 'object' ? base[scheme] : base;
  const neutral = (color: string) => (baseColor ? tint(color, baseColor) : color);

  const surfaces = { default: neutral(background.default), paper: neutral(background.paper) };
  const readable = (color: string) => ensureContrast(color, Object.values(surfaces), scheme);

  return {
    palette: {
      ...(accent && {
        primary: { main: typeof accent === 'object' ? accent[scheme] : readable(accent) },
      }),
      ...(baseColor && {
        secondary: { main: readable(neutral(secondary.main)) },
        background: surfaces,
        text: { primary: neutral(text.primary), secondary: readable(neutral(text.secondary)) },
        divider: neutral(divider),
      }),
    },
  };
}

export function createColorSchemes(colors: AtomaColors) {
  return {
    light: createColorScheme(colors, 'light'),
    dark: createColorScheme(colors, 'dark'),
  };
}
