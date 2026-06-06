import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import MuiButton from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import CheckIcon from '@mui/icons-material/Check';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '@mui/material/styles';
import type { AtomaTheme } from '../../theme/ThemeProvider';
import { useLoading } from '../../context/LoadingContext';
import type { ButtonProps } from './Button.types';

type ButtonState = 'idle' | 'loading' | 'success' | 'error' | 'confirm';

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
    pressScale = 0.97,
    disabled,
    onClick,
    children,
    fullWidth,
    ...rest
  },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;
  const theme = useTheme<AtomaTheme>();
  const reduced = useReducedMotion();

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

  const resolvedState: ButtonState = loading
    ? 'loading'
    : success
      ? 'success'
      : error
        ? 'error'
        : confirming
          ? 'confirm'
          : 'idle';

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

  const isInteractionDisabled = disabled || loading;

  let content: ReactNode;
  switch (resolvedState) {
    case 'loading':
      content = <CircularProgress size={18} color="inherit" thickness={5} />;
      break;
    case 'success':
      content = <CheckIcon fontSize="small" />;
      break;
    case 'error':
      content = <ErrorOutlineIcon fontSize="small" />;
      break;
    case 'confirm':
      content = confirmLabel;
      break;
    default:
      content = children;
  }

  const wrapperAnimate =
    resolvedState === 'error' && !reduced ? { x: [0, -6, 6, -4, 4, -2, 2, 0] } : { x: 0 };

  return (
    <motion.span
      style={{
        display: fullWidth ? 'block' : 'inline-block',
        width: fullWidth ? '100%' : undefined,
      }}
      animate={wrapperAnimate}
      transition={{ duration: reduced ? 0 : 0.4 }}
      whileTap={isInteractionDisabled || reduced ? undefined : { scale: pressScale }}
    >
      <MuiButton
        {...rest}
        ref={ref}
        fullWidth={fullWidth}
        disabled={isInteractionDisabled}
        aria-busy={loading || undefined}
        aria-live={loading || success || error ? 'polite' : undefined}
        onClick={handleClick}
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            minWidth: '1ch',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={resolvedState}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={
                reduced ? { duration: 0 } : { duration: 0.15, ...theme.motion.spring.snappy }
              }
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {content}
            </motion.span>
          </AnimatePresence>
        </span>
      </MuiButton>
    </motion.span>
  );
});
