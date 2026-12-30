'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useMotionTransition, type PrimitiveProps } from '../shared';

export type SlideDirection = 'top' | 'bottom' | 'left' | 'right';

export type SlideInProps = PrimitiveProps & {
  from?: SlideDirection;
  distance?: number;
};

function offsetFor(direction: SlideDirection, distance: number) {
  switch (direction) {
    case 'top':
      return { y: -distance };
    case 'bottom':
      return { y: distance };
    case 'left':
      return { x: -distance };
    case 'right':
      return { x: distance };
  }
}

export function SlideIn({
  children,
  from = 'bottom',
  distance = 20,
  delay,
  duration,
  easing,
  once = true,
  trigger = 'mount',
  disabled = false,
  className,
}: SlideInProps) {
  const reduced = useReducedMotion();
  const transition = useMotionTransition(easing, duration, delay);

  if (disabled || reduced) {
    return <div className={className}>{children}</div>;
  }

  const offset = offsetFor(from, distance);
  const initial = { opacity: 0, ...offset };
  const animate = { opacity: 1, x: 0, y: 0 };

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
