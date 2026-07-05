import { forwardRef, useState, type MouseEvent } from 'react';
import MuiCard from '@mui/material/Card';
import CardHeader from '@mui/material/CardHeader';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { motion, useReducedMotion } from 'framer-motion';
import { LoadingProvider, useLoading } from '../../context/LoadingContext';
import { Slot } from '../../utils/Slot';
import { AnimateHeight } from '../../primitives/AnimateHeight';
import type { CollapsibleCardProps } from './CollapsibleCard.types';

const contentSkeletonFallback = (
  <>
    <Skeleton variant="text" />
    <Skeleton variant="text" />
    <Skeleton variant="text" width="60%" />
  </>
);

export const CollapsibleCard = forwardRef<HTMLDivElement, CollapsibleCardProps>(
  function CollapsibleCard(
    {
      loading: loadingProp,
      title,
      subheader,
      avatar,
      actions,
      contentSkeleton,
      defaultExpanded = true,
      expanded: expandedProp,
      onExpandedChange,
      children,
      ...rest
    },
    ref,
  ) {
    const ctxLoading = useLoading();
    const loading = loadingProp ?? ctxLoading ?? false;
    const reduced = useReducedMotion();

    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const expanded = expandedProp ?? internalExpanded;

    const toggle = () => {
      if (loading) return;
      onExpandedChange?.(!expanded);
      if (expandedProp === undefined) setInternalExpanded(!expanded);
    };

    const chevron = (
      <IconButton
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse' : 'Expand'}
        disabled={loading}
        onClick={(event: MouseEvent) => {
          // Header click also toggles — don't fire twice.
          event.stopPropagation();
          toggle();
        }}
      >
        <motion.span
          style={{ display: 'inline-flex' }}
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{ duration: reduced ? 0 : 0.2 }}
        >
          <ExpandMoreIcon />
        </motion.span>
      </IconButton>
    );

    return (
      <MuiCard {...rest} ref={ref} aria-busy={loading || undefined}>
        <LoadingProvider loading={loading}>
          <Slot
            loading={loading}
            skeleton={
              <CardHeader
                avatar={
                  avatar != null ? (
                    <Skeleton variant="circular" width={40} height={40} />
                  ) : undefined
                }
                action={<Skeleton variant="circular" width={32} height={32} />}
                title={title != null ? <Skeleton variant="text" width="45%" /> : undefined}
                subheader={subheader != null ? <Skeleton variant="text" width="30%" /> : undefined}
              />
            }
          >
            <CardHeader
              avatar={avatar}
              action={chevron}
              title={title}
              subheader={subheader}
              onClick={toggle}
              sx={{ cursor: loading ? undefined : 'pointer' }}
            />
          </Slot>
          <AnimateHeight open={expanded}>
            {children != null &&
              (contentSkeleton === null ? (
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
          </AnimateHeight>
        </LoadingProvider>
      </MuiCard>
    );
  },
);
