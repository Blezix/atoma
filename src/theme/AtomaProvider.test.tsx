import type { ComponentPropsWithRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import MuiButton from '@mui/material/Button';
import { getContrastRatio, useTheme } from '@mui/material/styles';
import { AtomaProvider } from './AtomaProvider';
import { AtomaScript } from './AtomaScript';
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
  const theme = createAtomaTheme({
    theme: { colorSchemes: { light: { palette: { primary: { main: '#FACC15' } } } } },
  });

  it('recomputes colors derived from an override', () => {
    expect(theme.colorSchemes.light?.palette.primary).toMatchObject({
      main: '#FACC15',
      mainChannel: '250 204 21',
      contrastText: 'rgba(0, 0, 0, 0.87)',
    });
  });

  it('keeps the other defaults', () => {
    expect(theme.colorSchemes.light?.palette.background.default).toBe('#FAFAFA');
    expect(theme.colorSchemes.dark?.palette.primary.main).toBe('#FAFAFA');
  });

  it('keeps the accent readable in both modes', () => {
    for (const accent of ['#7C3AED', '#FACC15', '#1E3A8A', '#FFFFFF', '#000000']) {
      const { colorSchemes } = createAtomaTheme({ colors: { accent, base: '#64748B' } });
      for (const scheme of [colorSchemes.light, colorSchemes.dark]) {
        const { primary, text, background } = scheme!.palette;
        for (const surface of [background.default, background.paper]) {
          expect(getContrastRatio(primary.main, surface)).toBeGreaterThanOrEqual(4.5);
          expect(getContrastRatio(text.secondary, surface)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it('uses separate light and dark accents as given', () => {
    const { colorSchemes } = createAtomaTheme({
      colors: { accent: { light: '#FACC15', dark: '#7C3AED' } },
    });
    expect(colorSchemes.light?.palette.primary.main).toBe('#FACC15');
    expect(colorSchemes.dark?.palette.primary.main).toBe('#7C3AED');
  });

  it('tints neutrals with the base and leaves the accent alone', () => {
    const { colorSchemes } = createAtomaTheme({ colors: { base: 'hsl(215, 16%, 47%)' } });
    expect(colorSchemes.light?.palette.divider).not.toBe('#E4E4E7');
    expect(colorSchemes.light?.palette.primary.main).toBe('#18181B');
  });

  it('prefers theme over colors', () => {
    const { colorSchemes } = createAtomaTheme({
      colors: { accent: '#7C3AED' },
      theme: { colorSchemes: { dark: { palette: { primary: { main: '#22D3EE' } } } } },
    });
    expect(colorSchemes.light?.palette.primary.main).toBe('#7C3AED');
    expect(colorSchemes.dark?.palette.primary.main).toBe('#22D3EE');
  });
});
