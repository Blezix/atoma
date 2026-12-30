'use client';

import { forwardRef } from 'react';
import MuiCard from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Skeleton from '@mui/material/Skeleton';
import { LoadingProvider, useLoading } from '../../context/LoadingContext';
import { Slot } from '../../utils/Slot';
import type { CardProps } from './Card.types';

const contentSkeletonFallback = (
  <>
    <Skeleton variant="text" />
    <Skeleton variant="text" />
    <Skeleton variant="text" width="60%" />
  </>
);

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    loading: loadingProp,
    title,
    subheader,
    avatar,
    headerAction,
    image,
    imageAlt,
    imageHeight = 180,
    actions,
    contentSkeleton,
    children,
    ...rest
  },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;

  const hasHeader = title != null || subheader != null || avatar != null || headerAction != null;

  return (
    <MuiCard {...rest} ref={ref} aria-busy={loading || undefined}>
      <LoadingProvider loading={loading}>
        {hasHeader && (
          <Slot
            loading={loading}
            skeleton={
              <CardHeader
                avatar={
                  avatar != null ? (
                    <Skeleton variant="circular" width={40} height={40} />
                  ) : undefined
                }
                action={
                  headerAction != null ? (
                    <Skeleton variant="circular" width={32} height={32} />
                  ) : undefined
                }
                title={title != null ? <Skeleton variant="text" width="45%" /> : undefined}
                subheader={subheader != null ? <Skeleton variant="text" width="30%" /> : undefined}
              />
            }
          >
            <CardHeader avatar={avatar} action={headerAction} title={title} subheader={subheader} />
          </Slot>
        )}
        {image != null && (
          <Slot
            loading={loading}
            skeleton={<Skeleton variant="rectangular" height={imageHeight} />}
          >
            <CardMedia component="img" image={image} alt={imageAlt} height={imageHeight} />
          </Slot>
        )}
        {children != null &&
          (contentSkeleton === null ? (
            // Explicit opt-out: children stay mounted and skeletonize via LoadingContext.
            <CardContent>{children}</CardContent>
          ) : (
            <Slot
              loading={loading}
              skeleton={<CardContent>{contentSkeleton ?? contentSkeletonFallback}</CardContent>}
            >
              <CardContent>{children}</CardContent>
            </Slot>
          ))}
        {actions != null && <CardActions>{actions}</CardActions>}
      </LoadingProvider>
    </MuiCard>
  );
});
