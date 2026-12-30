'use client';

import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export type SlotProps = {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  duration?: number;
};

export function Slot({ loading, skeleton, children, duration = 0.18 }: SlotProps) {
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : { duration };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {loading ? (
        <motion.div
          key="skeleton"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
          aria-busy="true"
          aria-live="polite"
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={transition}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
