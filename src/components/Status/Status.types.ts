import type { SxProps, Theme } from '@mui/material/styles';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type StatusPaletteColor =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export type StatusOwnProps = {
  /** The status in words. The dot alone says nothing to people who cannot tell colors apart. */
  children: ReactNode;
  /**
   * A theme color or your own, such as one from a database: hex, or `rgb()` / `hsl()`
   * with commas. Anything else, also a missing color, is gray.
   */
  color?: StatusPaletteColor | (string & {}) | null;
  /** `soft` adds a background and colors the text. */
  variant?: 'plain' | 'soft';
  loading?: boolean;
  sx?: SxProps<Theme>;
};

export type StatusProps = Omit<ComponentPropsWithoutRef<'span'>, keyof StatusOwnProps> &
  StatusOwnProps;
