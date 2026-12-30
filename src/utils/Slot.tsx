'use client';

import type { CSSProperties, ReactNode } from 'react';
import { keyframes, styled } from '@mui/material/styles';
import { useChanged } from '../hooks/useChanged';

export type SlotProps = {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  /** Fade duration in seconds. */
  duration?: number;
};

const fadeIn = keyframes({ from: { opacity: 0 } });

const Fade = styled('div')({
  '&[data-animate="true"]': { animation: `${fadeIn} var(--slot-duration) ease-out` },
  '@media (prefers-reduced-motion: reduce)': { '&&': { animation: 'none' } },
});

export function Slot({ loading, skeleton, children, duration = 0.18 }: SlotProps) {
  const animate = useChanged(loading) || undefined;
  const style = { '--slot-duration': `${duration}s` } as CSSProperties;

  return loading ? (
    <Fade key="skeleton" data-animate={animate} style={style} aria-busy="true" aria-live="polite">
      {skeleton}
    </Fade>
  ) : (
    <Fade key="content" data-animate={animate} style={style}>
      {children}
    </Fade>
  );
}
