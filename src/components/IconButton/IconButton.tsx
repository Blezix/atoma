'use client';

import { forwardRef } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import Tooltip from '@mui/material/Tooltip';
import { useLoading } from '../../context/LoadingContext';
import { Status } from '../Button/Button.styles';
import { Icon, Root, Wrapper } from './IconButton.styles';
import type { IconButtonProps } from './IconButton.types';

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  {
    icon,
    label,
    variant = 'text',
    color = variant === 'contained' ? 'primary' : 'default',
    loading: loadingProp,
    disabled,
    ...rest
  },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;

  return (
    <Tooltip title={label} enterDelay={350}>
      {/* A disabled button fires no events, so the tooltip needs a wrapper. It must not be named too. */}
      <Wrapper aria-label={undefined}>
        <Root
          {...rest}
          ref={ref}
          variant={variant}
          color={color === 'default' ? 'inherit' : color}
          disabled={disabled || loading}
          data-neutral={color === 'default' || undefined}
          aria-label={label}
          aria-busy={loading || undefined}
        >
          <Icon className="atoma-icon">{icon}</Icon>
          {loading && (
            <Status aria-hidden>
              <CircularProgress size={16} color="inherit" thickness={5} />
            </Status>
          )}
        </Root>
      </Wrapper>
    </Tooltip>
  );
});
