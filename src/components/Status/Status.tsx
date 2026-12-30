'use client';

import { forwardRef, type MouseEvent } from 'react';
import Skeleton from '@mui/material/Skeleton';
import { useLoading } from '../../context/LoadingContext';
import { Dot, Root, Text } from './Status.styles';
import { getTone } from './tone';
import type { StatusProps } from './Status.types';

// Native tooltip with the full text, only when it does not fit.
const showCutText = ({ currentTarget }: MouseEvent<HTMLElement>) => {
  const cut = currentTarget.scrollWidth > currentTarget.clientWidth;
  currentTarget.title = cut ? (currentTarget.textContent ?? '') : '';
};

export const Status = forwardRef<HTMLSpanElement, StatusProps>(function Status(
  { children, color, variant = 'plain', loading: loadingProp, style, ...rest },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;

  return (
    <Root
      {...rest}
      ref={ref}
      style={{ ...getTone(color), ...style }}
      data-variant={variant}
      aria-busy={loading || undefined}
    >
      {loading ? (
        <Skeleton
          variant="rounded"
          width="100%"
          height={variant === 'soft' ? '100%' : 14}
          sx={{ minWidth: 64 }}
        />
      ) : (
        <>
          <Dot />
          <Text onMouseEnter={showCutText}>{children}</Text>
        </>
      )}
    </Root>
  );
});
