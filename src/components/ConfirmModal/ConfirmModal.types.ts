import type { DialogProps } from '@mui/material/Dialog';
import type { ReactNode } from 'react';
import type { ButtonProps } from '../Button';

export type ConfirmModalOwnProps = {
  open: boolean;
  /** Called by the cancel button, Escape and a click outside. */
  onClose: () => void;
  /** Does not close the window, so it can stay open with `busy` until the work is done. */
  onConfirm: () => void;
  /** Also the accessible name of the window. */
  title: ReactNode;
  /** Explains what will happen. */
  children?: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  /** Color of the confirm button. Use `error` for deleting. */
  color?: ButtonProps['color'];
  /** Shows a spinner on the confirm button and blocks closing. */
  busy?: boolean;
};

export type ConfirmModalProps = Omit<DialogProps, keyof ConfirmModalOwnProps> &
  ConfirmModalOwnProps;
