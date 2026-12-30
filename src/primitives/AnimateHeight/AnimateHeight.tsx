'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMotionTransition, type PrimitiveProps } from '../shared';

export type AnimateHeightProps = Pick<
  PrimitiveProps,
  'children' | 'delay' | 'duration' | 'easing' | 'disabled' | 'className'
> & {
  open: boolean;
};

export function AnimateHeight({
  open,
  children,
  delay,
  duration,
  easing,
  disabled = false,
  className,
}: AnimateHeightProps): ReactNode {
  const reduced = useReducedMotion();
  const transition = useMotionTransition(easing, duration, delay);

  if (disabled || reduced) {
    return open ? <div className={className}>{children}</div> : null;
  }

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          className={className}
          style={{ overflow: 'hidden' }}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={transition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
