'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useMotionTransition, type PrimitiveProps } from '../shared';

export type ScaleInProps = PrimitiveProps & {
  from?: number;
};

export function ScaleIn({
  children,
  from = 0.95,
  delay,
  duration,
  easing,
  once = true,
  trigger = 'mount',
  disabled = false,
  className,
}: ScaleInProps) {
  const reduced = useReducedMotion();
  const transition = useMotionTransition(easing, duration, delay);

  if (disabled || reduced) {
    return <div className={className}>{children}</div>;
  }

  const initial = { opacity: 0, scale: from };
  const animate = { opacity: 1, scale: 1 };

  if (trigger === 'scroll') {
    return (
      <motion.div
        className={className}
        initial={initial}
        whileInView={animate}
        viewport={{ once }}
        transition={transition}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={initial}
      animate={animate}
      transition={transition}
    >
      {children}
    </motion.div>
  );
}
