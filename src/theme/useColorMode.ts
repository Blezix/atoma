'use client';

import { useColorScheme } from '@mui/material/styles';

export type ColorMode = 'light' | 'dark' | 'system';

export type UseColorModeResult = {
  /** Undefined until hydration, because the server does not know the saved mode. */
  mode: ColorMode | undefined;
  setMode: (mode: ColorMode) => void;
};

export function useColorMode(): UseColorModeResult {
  const { mode, setMode } = useColorScheme();
  return { mode, setMode };
}
