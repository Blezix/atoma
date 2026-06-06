import { useMemo, type ReactNode } from 'react';
import {
  createTheme,
  ThemeProvider as MuiThemeProvider,
  type Theme,
  type ThemeOptions,
} from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { motionPresets, type MotionPresets } from './motion';
import { radii, spacing, type Radii, type Spacing } from './tokens';

export type AtomaThemeExtensions = {
  motion: MotionPresets;
  atoma: {
    radii: Radii;
    spacing: Spacing;
  };
};

export type AtomaTheme = Theme & AtomaThemeExtensions;

declare module '@mui/material/styles' {
  interface Theme extends AtomaThemeExtensions {}
  interface ThemeOptions {
    motion?: Partial<MotionPresets>;
    atoma?: Partial<AtomaThemeExtensions['atoma']>;
  }
}

export const atomaTheme: AtomaTheme = createTheme({
  motion: motionPresets,
  atoma: { radii, spacing },
}) as AtomaTheme;

export type ThemeProviderProps = {
  theme?: ThemeOptions;
  children: ReactNode;
  disableCssBaseline?: boolean;
};

export function ThemeProvider({
  theme,
  children,
  disableCssBaseline = false,
}: ThemeProviderProps) {
  const merged = useMemo<AtomaTheme>(() => {
    if (!theme) return atomaTheme;
    return createTheme({
      ...theme,
      motion: { ...motionPresets, ...(theme.motion ?? {}) },
      atoma: {
        radii: { ...radii, ...(theme.atoma?.radii ?? {}) },
        spacing: { ...spacing, ...(theme.atoma?.spacing ?? {}) },
      },
    }) as AtomaTheme;
  }, [theme]);

  return (
    <MuiThemeProvider theme={merged}>
      {!disableCssBaseline && <CssBaseline />}
      {children}
    </MuiThemeProvider>
  );
}
