import type { ButtonProps as MuiButtonProps } from '@mui/material/Button';
import type { ReactNode } from 'react';

export type ButtonOwnProps = {
  loading?: boolean;
  success?: boolean;
  error?: boolean;
  confirmable?: boolean;
  confirmLabel?: ReactNode;
  confirmTimeoutMs?: number;
  successResetMs?: number;
  errorResetMs?: number;
  onSuccessAutoReset?: () => void;
  onErrorAutoReset?: () => void;
  pressScale?: number;
};

export type ButtonProps = Omit<MuiButtonProps, 'disabled'> &
  ButtonOwnProps & {
    disabled?: boolean;
  };
