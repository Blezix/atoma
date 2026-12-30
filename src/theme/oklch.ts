import { decomposeColor, hslToRgb } from '@mui/material/styles';

// OKLCH keeps perceived lightness stable across hues, which HSL does not.
export type Oklch = { l: number; c: number; h: number };

const toLinear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

const toGamma = (value: number) =>
  value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function toOklch(color: string): Oklch {
  const { values } = decomposeColor(color.startsWith('hsl') ? hslToRgb(color) : color);
  const [r, g, b] = values.map((value) => toLinear(value / 255));

  const long = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const medium = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const short = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const l = 0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short;
  const labA = 1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short;
  const labB = 0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short;

  const hue = (Math.atan2(labB, labA) * 180) / Math.PI;
  return { l, c: Math.hypot(labA, labB), h: (hue + 360) % 360 };
}

function toLinearRgb({ l, c, h }: Oklch) {
  const labA = c * Math.cos((h * Math.PI) / 180);
  const labB = c * Math.sin((h * Math.PI) / 180);

  const long = (l + 0.3963377774 * labA + 0.2158037573 * labB) ** 3;
  const medium = (l - 0.1055613458 * labA - 0.0638541728 * labB) ** 3;
  const short = (l - 0.0894841775 * labA - 1.291485548 * labB) ** 3;

  return [
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
  ];
}

/** Lowers the chroma until the color fits sRGB. */
export function fromOklch({ l, c, h }: Oklch): string {
  const lightness = clamp(l);
  let chroma = c;
  let rgb = toLinearRgb({ l: lightness, c: chroma, h });
  while (chroma > 0.001 && rgb.some((value) => value < -0.001 || value > 1.001)) {
    chroma *= 0.9;
    rgb = toLinearRgb({ l: lightness, c: chroma, h });
  }

  const hex = rgb.map((value) =>
    Math.round(toGamma(clamp(value)) * 255)
      .toString(16)
      .padStart(2, '0'),
  );
  return `#${hex.join('').toUpperCase()}`;
}
