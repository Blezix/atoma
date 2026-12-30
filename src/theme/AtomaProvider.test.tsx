import type { ComponentPropsWithRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import MuiButton from '@mui/material/Button';
import { getContrastRatio, useTheme } from '@mui/material/styles';
import { AtomaProvider } from './AtomaProvider';
import { AtomaScript } from './AtomaScript';
import { fromOklch, toOklch } from './oklch';
import { createAtomaTheme } from './theme';
import { useColorMode } from './useColorMode';

const root = document.documentElement;

function ModeSwitch() {
  const { mode, setMode } = useColorMode();
  return <button onClick={() => setMode('dark')}>{mode ?? 'unknown'}</button>;
}

function RouterLink(props: ComponentPropsWithRef<'a'>) {
  return <a data-router-link {...props} />;
}

function Radius() {
  return <span>{useTheme().shape.borderRadius}</span>;
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  root.removeAttribute('data-theme');
});

describe('AtomaProvider', () => {
  it('follows the system mode by default', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addListener() {}, removeListener() {} }));
    render(<AtomaProvider><ModeSwitch /></AtomaProvider>);
    expect(screen.getByRole('button')).toHaveTextContent('system');
    expect(root).toHaveAttribute('data-theme', 'dark');
  });

  it('switches and stores the mode', () => {
    render(<AtomaProvider><ModeSwitch /></AtomaProvider>);
    fireEvent.click(screen.getByRole('button'));
    expect(root).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem('atoma-mode')).toBe('dark');
  });

  it('does not guess the mode on the server', () => {
    const html = renderToString(<AtomaProvider><ModeSwitch /></AtomaProvider>);
    expect(html).toContain('unknown');
  });

  it('renders links with linkComponent', () => {
    render(
      <AtomaProvider linkComponent={RouterLink}>
        <MuiButton href="/about">About</MuiButton>
      </AtomaProvider>,
    );
    const link = screen.getByRole('link', { name: 'About' });
    expect(link).toHaveAttribute('href', '/about');
    expect(link).toHaveAttribute('data-router-link');
  });

  it('applies theme overrides', () => {
    render(<AtomaProvider theme={{ shape: { borderRadius: 10 } }}><Radius /></AtomaProvider>);
    expect(screen.getByText('10')).toBeInTheDocument();
  });
});

describe('AtomaScript', () => {
  it('applies the mode saved by the provider', () => {
    localStorage.setItem('atoma-mode', 'dark');
    const container = document.createElement('div');
    container.innerHTML = renderToString(<AtomaScript />);
    new Function(container.querySelector('script')?.textContent ?? '')();
    expect(root).toHaveAttribute('data-theme', 'dark');
  });
});

describe('createAtomaTheme', () => {
  it('derives shades from a color set in theme', () => {
    const { colorSchemes } = createAtomaTheme({
      theme: { colorSchemes: { light: { palette: { primary: { main: '#FACC15' } } } } },
    });
    expect(colorSchemes.light?.palette.primary).toMatchObject({
      main: '#FACC15',
      mainChannel: '250 204 21',
      contrastText: '#0B0B0D',
    });
    expect(colorSchemes.light?.palette.background.default).toBe('#FAFAFA');
    expect(colorSchemes.dark?.palette.primary.main).toBe('#FAFAFA');
  });

  it('keeps every color combination readable', () => {
    const samples = ['#7C3AED', '#FACC15', '#1E3A8A', '#16A34A', '#64748B', '#FFFFFF', '#000000'];
    const backgrounds = [undefined, '#EEF6F6', '#0E0B16', { light: '#F6F8FB', dark: '#0A0A0A' }];

    for (const background of backgrounds) {
      for (const color of samples) {
        const { colorSchemes } = createAtomaTheme({
          colors: { background, primary: color, secondary: color, accent: color },
        });
        for (const scheme of [colorSchemes.light, colorSchemes.dark]) {
          const { primary, secondary, accent, text, background: surface } = scheme!.palette;
          for (const role of [primary, secondary, accent]) {
            expect(getContrastRatio(role.main, role.contrastText)).toBeGreaterThanOrEqual(4.5);
            expect(getContrastRatio(role.text, surface.default)).toBeGreaterThanOrEqual(4.5);
            expect(getContrastRatio(role.text, surface.paper)).toBeGreaterThanOrEqual(4.5);
          }
          expect(getContrastRatio(text.secondary, surface.default)).toBeGreaterThanOrEqual(4.5);
          expect(getContrastRatio(text.secondary, surface.paper)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('keeps a light color on buttons and darkens it only as text', () => {
    const { colorSchemes } = createAtomaTheme({ colors: { primary: '#FACC15' } });
    expect(colorSchemes.light?.palette.primary.main).toBe('#FACC15');
    expect(colorSchemes.light?.palette.primary.text).not.toBe('#FACC15');
  });

  it('uses separate light and dark colors as given', () => {
    const { colorSchemes } = createAtomaTheme({
      colors: {
        background: { light: '#F6F8FB', dark: '#0A0A0A' },
        primary: { light: '#FACC15', dark: '#254A94' },
      },
    });
    expect(colorSchemes.light?.palette.background.default).toBe('#F6F8FB');
    expect(colorSchemes.dark?.palette.background.default).toBe('#0A0A0A');
    expect(colorSchemes.light?.palette.primary.main).toBe('#FACC15');
    expect(colorSchemes.dark?.palette.primary.main).toBe('#254A94');
  });

  it('applies a single background to its own mode and only tints the other', () => {
    const { colorSchemes } = createAtomaTheme({ colors: { background: '#0E0B16' } });
    expect(colorSchemes.dark?.palette.background.default).toBe('#0E0B16');
    expect(getContrastRatio(colorSchemes.light!.palette.background.default, '#000')).toBeGreaterThan(15);
  });

  it('falls back to primary for the accent', () => {
    const { colorSchemes } = createAtomaTheme({ colors: { primary: '#7C3AED' } });
    expect(colorSchemes.light?.palette.accent.main).toBe('#7C3AED');
  });

  it('prefers theme over colors, including the derived shades', () => {
    const { colorSchemes } = createAtomaTheme({
      colors: { primary: '#7C3AED' },
      theme: { colorSchemes: { dark: { palette: { primary: { main: '#22D3EE' } } } } },
    });
    const byHand = createAtomaTheme({ colors: { primary: { light: '#7C3AED', dark: '#22D3EE' } } });
    expect(colorSchemes.light?.palette.primary.main).toBe('#7C3AED');
    expect(colorSchemes.dark?.palette.primary).toEqual(byHand.colorSchemes.dark?.palette.primary);
  });
});

describe('oklch', () => {
  it('converts there and back', () => {
    for (const color of ['#7C3AED', '#FACC15', '#18181B', '#FFFFFF', '#000000']) {
      expect(fromOklch(toOklch(color))).toBe(color);
    }
    expect(fromOklch(toOklch('hsl(0, 100%, 50%)'))).toBe('#FF0000');
  });
});
