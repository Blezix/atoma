'use client';

import { forwardRef, useId, useState, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import MuiCard from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import { ChevronDown } from 'lucide-react';
import { LoadingProvider, useLoading } from '../../context/LoadingContext';
import { useChanged } from '../../hooks/useChanged';
import { Content, Header } from '../Card/Card.parts';
import { Body, BodyInner, Toggle } from './CollapsibleCard.styles';
import type { CollapsibleCardProps } from './CollapsibleCard.types';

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
    const id = useId();

    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
    const expanded = expandedProp ?? internalExpanded;
    const toggled = useChanged(expanded);
    // Content mounts on the first expand. Later it is only hidden, so typed text survives.
    const [mounted, setMounted] = useState(expanded);
    if (expanded && !mounted) setMounted(true);

    const toggle = () => {
      if (loading) return;
      onExpandedChange?.(!expanded);
      if (expandedProp === undefined) setInternalExpanded(!expanded);
    };

    const chevron = (
      // Named after the card title, so there is no text to translate.
      <Toggle
        aria-expanded={expanded}
        aria-controls={mounted ? `${id}-body` : undefined}
        aria-labelledby={title != null ? `${id}-title` : undefined}
        aria-label={title != null ? undefined : expanded ? 'Collapse' : 'Expand'}
        disabled={loading}
        disableRipple
        onClick={(event: MouseEvent) => {
          // Header click also toggles — don't fire twice.
          event.stopPropagation();
          toggle();
        }}
      >
        <ChevronDown />
      </Toggle>
    );

    return (
      <MuiCard {...rest} ref={ref} aria-busy={loading || undefined}>
        <LoadingProvider loading={loading}>
          <Header
            loading={loading}
            title={title}
            subheader={subheader}
            avatar={avatar}
            action={chevron}
            actionSize={32}
            onClick={toggle}
            slotProps={{ title: { id: `${id}-title` } }}
            sx={{ cursor: 'pointer' }}
          />
          {mounted && (
            <Body
              id={`${id}-body`}
              data-open={expanded}
              data-animate={toggled || undefined}
              onInvalidCapture={() => {
                // The browser can only point at an invalid field that is visible right away.
                if (!expanded) flushSync(toggle);
              }}
            >
              <BodyInner>
                {children != null && (
                  <Content loading={loading} skeleton={contentSkeleton} divided>
                    {children}
                  </Content>
                )}
                {actions != null && <CardActions>{actions}</CardActions>}
              </BodyInner>
            </Body>
          )}
        </LoadingProvider>
      </MuiCard>
    );
  },
);
