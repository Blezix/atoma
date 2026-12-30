import type { ButtonProps as MuiButtonProps } from '@mui/material/Button';
import type { ReactNode } from 'react';

export type IconButtonOwnProps = {
  icon: ReactNode;
  /** Shown as the tooltip and used as the accessible name. */
  label: string;
  /** Defaults to `primary` when contained, otherwise to a neutral gray. */
  color?: MuiButtonProps['color'] | 'default';
  loading?: boolean;
};

export type IconButtonProps = Omit<
  MuiButtonProps,
  keyof IconButtonOwnProps | 'aria-label' | 'children' | 'startIcon' | 'endIcon' | 'fullWidth'
> &
  IconButtonOwnProps;
