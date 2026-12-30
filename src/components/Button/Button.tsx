'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { Check, CircleAlert } from 'lucide-react';
import { useLoading } from '../../context/LoadingContext';
import { Label, Labels, Root, Status } from './Button.styles';
import type { ButtonProps } from './Button.types';

const statusIcons = {
  loading: <CircularProgress size={18} color="inherit" thickness={5} />,
  success: <Check size={20} />,
  error: <CircleAlert size={20} />,
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    loading: loadingProp,
    success = false,
    error = false,
    confirmable = false,
    confirmLabel = 'Confirm?',
    confirmTimeoutMs = 3000,
    successResetMs = 2000,
    errorResetMs = 2000,
    onSuccessAutoReset,
    onErrorAutoReset,
    pressScale,
    disabled,
    onClick,
    children,
    style,
    ...rest
  },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;

  const [confirming, setConfirming] = useState(false);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (!success || !onSuccessAutoReset) return;
    const t = setTimeout(onSuccessAutoReset, successResetMs);
    return () => clearTimeout(t);
  }, [success, successResetMs, onSuccessAutoReset]);

  useEffect(() => {
    if (!error || !onErrorAutoReset) return;
    const t = setTimeout(onErrorAutoReset, errorResetMs);
    return () => clearTimeout(t);
  }, [error, errorResetMs, onErrorAutoReset]);

  const status = loading ? 'loading' : success ? 'success' : error ? 'error' : undefined;

  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      if (loading || disabled) return;

      if (confirmable && !confirming) {
        event.preventDefault();
        setConfirming(true);
        confirmTimer.current = setTimeout(() => setConfirming(false), confirmTimeoutMs);
        return;
      }

      if (confirmable && confirming) {
        if (confirmTimer.current) clearTimeout(confirmTimer.current);
        setConfirming(false);
      }

      onClick?.(event);
    },
    [confirmable, confirming, confirmTimeoutMs, disabled, loading, onClick],
  );

  return (
    <Root
      {...rest}
      ref={ref}
      style={{ '--button-press-scale': pressScale, ...style } as CSSProperties}
      disabled={disabled || loading}
      data-status={status}
      aria-busy={loading || undefined}
      aria-live={status ? 'polite' : undefined}
      onClick={handleClick}
    >
      <Labels>
        <Label data-visible={!status && !confirming} aria-hidden={confirming || undefined}>
          {children}
        </Label>
        {confirmable && (
          <Label data-visible={!status && confirming} aria-hidden={!confirming || undefined}>
            {confirmLabel}
          </Label>
        )}
      </Labels>
      {status && (
        <Status key={status} aria-hidden>
          {statusIcons[status]}
        </Status>
      )}
    </Root>
  );
});
