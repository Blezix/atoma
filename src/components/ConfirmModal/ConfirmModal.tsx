'use client';

import { forwardRef, useId } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { Button } from '../Button';
import { Frozen } from '../Modal/Frozen';
import { Body } from '../Modal/Modal.styles';
import type { ConfirmModalProps } from './ConfirmModal.types';

export const ConfirmModal = forwardRef<HTMLDivElement, ConfirmModalProps>(function ConfirmModal(
  {
    open,
    onClose,
    onConfirm,
    title,
    children,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    color = 'primary',
    busy = false,
    ...rest
  },
  ref,
) {
  const id = useId();

  return (
    <Dialog
      role="alertdialog"
      aria-describedby={children != null ? id : undefined}
      maxWidth="xs"
      fullWidth
      {...rest}
      ref={ref}
      open={open}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      {/* `inert` stops a second click while the window fades out. */}
      <Body inert={!open}>
        <Frozen open={open}>
          <DialogTitle>{title}</DialogTitle>
          {children != null && (
            <DialogContent dividers id={id}>
              {children}
            </DialogContent>
          )}
          <DialogActions>
            {/* The safe answer gets the focus. `loading` is set so an outer context cannot block it. */}
            <Button autoFocus loading={false} disabled={busy} onClick={() => onClose()}>
              {cancelLabel}
            </Button>
            <Button variant="contained" color={color} loading={busy} onClick={() => onConfirm()}>
              {confirmLabel}
            </Button>
          </DialogActions>
        </Frozen>
      </Body>
    </Dialog>
  );
});
