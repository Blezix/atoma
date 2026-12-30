import type { CSSProperties } from 'react';
import { createTone } from '../../theme/colors';
import type { StatusOwnProps } from './Status.types';

const paletteColors = ['primary', 'secondary', 'accent', 'success', 'warning', 'error', 'info'];

// Tables repeat a few colors in hundreds of rows.
const cache = new Map<string, CSSProperties | undefined>();

function createCustomTone(color: string) {
  try {
    const light = createTone(color, 'light');
    const dark = createTone(color, 'dark');
    return {
      '--status-light-main': light.main,
      '--status-light-soft': light.soft,
      '--status-light-softText': light.softText,
      '--status-dark-main': dark.main,
      '--status-dark-soft': dark.soft,
      '--status-dark-softText': dark.softText,
    } as CSSProperties;
  } catch {
    // One bad color from a database must not break the whole table, so it stays gray.
    return undefined;
  }
}

export function getTone(color: StatusOwnProps['color']): CSSProperties | undefined {
  if (!color) return undefined;
  if (!cache.has(color)) {
    const tone = paletteColors.includes(color)
      ? ({
          '--status-main': `var(--atoma-palette-${color}-main)`,
          '--status-soft': `var(--atoma-palette-${color}-soft)`,
          '--status-softText': `var(--atoma-palette-${color}-softText)`,
        } as CSSProperties)
      : createCustomTone(color);
    cache.set(color, tone);
  }
  return cache.get(color);
}
