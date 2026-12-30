import type { SxProps, Theme } from '@mui/material/styles';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type InputOwnProps = {
  /** Shown above the field. A field without it needs an `aria-label`. */
  label?: ReactNode;
  hint?: ReactNode;
  /** Error message. Marks the field as invalid and replaces the hint. */
  error?: string;
  /** Content before the value, such as an icon. */
  start?: ReactNode;
  /** Content after the value, such as a unit or an `IconButton`. */
  end?: ReactNode;
  size?: 'small' | 'medium' | 'large';
  /** Renders a textarea that grows with its content. */
  multiline?: boolean;
  /** Minimum number of rows when multiline. */
  rows?: number;
  loading?: boolean;
  /** Labels of the button that `type="password"` adds. */
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  /** Applied to the wrapper, like `className` and `style`. Other props go to the input. */
  sx?: SxProps<Theme>;
};

export type InputProps = Omit<ComponentPropsWithoutRef<'input'>, keyof InputOwnProps | 'color'> &
  InputOwnProps;
