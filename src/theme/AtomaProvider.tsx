'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Notifications } from '../components/Notify/Notifications';
import type { AtomaColors } from './colors';
import { COLOR_MODE_STORAGE_KEY } from './constants';
import { createAtomaTheme, type AtomaThemeOptions, type LinkComponent } from './theme';

export type AtomaProviderProps = {
  children: ReactNode;
  /** Project colors, the shades are generated. Define it outside the component, like `theme`. */
  colors?: AtomaColors;
  linkComponent?: LinkComponent;
  /** Wins over `colors`. Define it outside the component: a new object rebuilds the whole theme. */
  theme?: AtomaThemeOptions;
};

// A provider inside another one, for a part with other colors, must not show notifications again.
const NestedContext = createContext(false);

export function AtomaProvider({ children, colors, linkComponent, theme }: AtomaProviderProps) {
  const nested = useContext(NestedContext);
  const atomaTheme = useMemo(
    () => createAtomaTheme({ colors, linkComponent, theme }),
    [colors, linkComponent, theme],
  );

  return (
    <ThemeProvider
      theme={atomaTheme}
      modeStorageKey={COLOR_MODE_STORAGE_KEY}
      disableTransitionOnChange
    >
      <CssBaseline />
      <NestedContext value>{children}</NestedContext>
      {!nested && <Notifications />}
    </ThemeProvider>
  );
}
