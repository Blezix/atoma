import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { decomposeColor, getContrastRatio } from '@mui/material/styles';
import { AtomaProvider } from '../../theme';
import { createTone, palettes, type Scheme } from '../../theme/colors';
import { fromOklch } from '../../theme/oklch';
import { LoadingProvider } from '../../context/LoadingContext';
import { Status } from './Status';

const renderWithTheme = (ui: React.ReactElement) => render(<AtomaProvider>{ui}</AtomaProvider>);
const root = (text: string) => screen.getByText(text).parentElement!;

/** Puts a translucent color on a surface, as the browser does. */
function flatten(color: string, surface: string) {
  const values: number[] = decomposeColor(color).values;
  const [r, g, b, a = 1] = values;
  const base = decomposeColor(surface).values;
  const mixed = [r, g, b].map((value, i) => Math.round(value * a + base[i] * (1 - a)));
  return `rgb(${mixed.join(', ')})`;
}

describe('Status', () => {
  it('uses theme colors through CSS variables', () => {
    renderWithTheme(<Status color="success">Active</Status>);
    expect(root('Active').style.getPropertyValue('--status-main')).toBe(
      'var(--atoma-palette-success-main)',
    );
  });

  it('prepares a custom color for both modes', () => {
    renderWithTheme(<Status color="#1E3A8A">Navy</Status>);
    const { style } = root('Navy');
    expect(style.getPropertyValue('--status-light-main')).toBe('#1E3A8A');
    expect(style.getPropertyValue('--status-dark-main')).not.toBe('#1E3A8A');
  });

  it.each([null, undefined, '', '#zz', '254A94', 'red', 'rgb(1 2 3)'])(
    'stays gray instead of crashing for %s',
    (color) => {
      renderWithTheme(<Status color={color}>Unknown</Status>);
      expect(root('Unknown').getAttribute('style')).toBeFalsy();
    },
  );

  it.each<Scheme>(['light', 'dark'])('keeps soft text readable for any color in %s mode', (scheme) => {
    const { paper, default: page } = palettes[scheme].background;
    for (const l of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
      for (const c of [0, 0.04, 0.12, 0.25]) {
        for (let h = 0; h < 360; h += 30) {
          const color = fromOklch({ l, c, h });
          const { soft, softText } = createTone(color, scheme);
          for (const surface of [paper, page]) {
            const contrast = getContrastRatio(softText, flatten(soft, surface));
            expect(contrast, `${color} on ${surface}`).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });

  it('shows a skeleton while loading, also from context', () => {
    renderWithTheme(
      <LoadingProvider loading>
        <Status data-testid="status">Active</Status>
      </LoadingProvider>,
    );
    expect(screen.queryByText('Active')).toBeNull();
    expect(screen.getByTestId('status')).toHaveAttribute('aria-busy', 'true');
  });

  it('shows the full text on hover only when it is cut', () => {
    renderWithTheme(<Status>Waiting for the client</Status>);
    const text = screen.getByText('Waiting for the client');
    fireEvent.mouseEnter(text);
    expect(text.title).toBe('');
    Object.defineProperty(text, 'scrollWidth', { value: 200 });
    fireEvent.mouseEnter(text);
    expect(text.title).toBe('Waiting for the client');
  });
});
