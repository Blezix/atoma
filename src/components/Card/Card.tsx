'use client';

import { forwardRef } from 'react';
import MuiCard from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardMedia from '@mui/material/CardMedia';
import Skeleton from '@mui/material/Skeleton';
import { LoadingProvider, useLoading } from '../../context/LoadingContext';
import { Slot } from '../../utils/Slot';
import { Content, Header } from './Card.parts';
import type { CardProps } from './Card.types';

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
          <Header
            loading={loading}
            title={title}
            subheader={subheader}
            avatar={avatar}
            action={headerAction}
            actionSize={38}
          />
        )}
        {image != null && (
          <Slot
            loading={loading}
            skeleton={<Skeleton variant="rectangular" height={imageHeight} />}
          >
            <CardMedia component="img" image={image} alt={imageAlt} height={imageHeight} />
          </Slot>
        )}
        {children != null && (
          <Content
            loading={loading}
            skeleton={contentSkeleton}
            divided={hasHeader && image == null}
          >
            {children}
          </Content>
        )}
        {actions != null && <CardActions>{actions}</CardActions>}
      </LoadingProvider>
    </MuiCard>
  );
});
