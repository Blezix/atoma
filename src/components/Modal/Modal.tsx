'use client';

import { forwardRef } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { X } from 'lucide-react';
import { LoadingProvider, useLoading } from '../../context/LoadingContext';
import { ContentSlot } from '../../utils/ContentSlot';
import { IconButton } from '../IconButton';
import { Frozen } from './Frozen';
import { ActionsStart, Body, Form, Header } from './Modal.styles';
import type { ModalProps } from './Modal.types';

export const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    open,
    onClose,
    title,
    children,
    actions,
    actionsStart,
    onSubmit,
    noValidate,
    loading: loadingProp,
    busy = false,
    contentSkeleton,
    closeLabel = 'Close',
    ...rest
  },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;

  const handleSubmit: ModalProps['onSubmit'] = (event) => {
    event.preventDefault();
    // React events leave the portal, so a form around the modal would submit too.
    event.stopPropagation();
    if (!busy && !loading) onSubmit?.(event);
  };

  const body = (
    <Frozen open={open}>
      <Header>
        <DialogTitle>{title}</DialogTitle>
        <IconButton
          icon={<X />}
          label={closeLabel}
          size="small"
          loading={false}
          disabled={busy}
          onClick={() => onClose()}
        />
      </Header>
      <LoadingProvider loading={loading}>
        {children != null && (
          <DialogContent dividers>
            <ContentSlot loading={loading} skeleton={contentSkeleton}>
              {children}
            </ContentSlot>
          </DialogContent>
        )}
        {(actions != null || actionsStart != null) && (
          <DialogActions>
            {actionsStart != null && <ActionsStart>{actionsStart}</ActionsStart>}
            {actions}
          </DialogActions>
        )}
      </LoadingProvider>
    </Frozen>
  );

  return (
    <Dialog
      fullWidth
      {...rest}
      ref={ref}
      open={open}
      onClose={(_event, reason) => {
        if (busy || (onSubmit && reason === 'backdropClick')) return;
        onClose();
      }}
    >
      {/* `inert` stops a second click while the window fades out. */}
      {onSubmit ? (
        <Form inert={!open} noValidate={noValidate} onSubmit={handleSubmit}>
          {body}
        </Form>
      ) : (
        <Body inert={!open}>{body}</Body>
      )}
    </Dialog>
  );
});
