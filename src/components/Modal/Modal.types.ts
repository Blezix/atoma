import type { DialogProps } from '@mui/material/Dialog';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export type ModalOwnProps = {
  open: boolean;
  /** Called by the close button, Escape and a click outside. */
  onClose: () => void;
  /** Also the accessible name of the window. */
  title: ReactNode;
  children?: ReactNode;
  /** Footer buttons on the right. */
  actions?: ReactNode;
  /** Footer buttons on the left, such as "Delete". */
  actionsStart?: ReactNode;
  /**
   * Turns the window into a form, so a `type="submit"` button and Enter submit it.
   * A click outside no longer closes the window, because typed text would be lost.
   */
  onSubmit?: ComponentPropsWithoutRef<'form'>['onSubmit'];
  /** Turns off the browser validation of the form. */
  noValidate?: boolean;
  /** Shows a skeleton in place of the content. */
  loading?: boolean;
  /** Blocks closing and submitting while a save is running. The content stays as it is. */
  busy?: boolean;
  /**
   * Skeleton for the content while loading. Defaults to three text lines.
   * Pass `null` to keep children mounted and let Atoma children skeletonize
   * themselves via LoadingContext.
   */
  contentSkeleton?: ReactNode;
  closeLabel?: string;
};

export type ModalProps = Omit<DialogProps, keyof ModalOwnProps> & ModalOwnProps;
