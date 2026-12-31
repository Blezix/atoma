'use client';

import { motion } from 'framer-motion';
import { useMotionTransition, type PrimitiveProps } from '../shared';

export type FadeInProps = PrimitiveProps;

export function FadeIn({
  children,
  delay,
  duration,
  easing,
  once = true,
  trigger = 'mount',
  disabled = false,
  className,
}: FadeInProps) {
  const transition = useMotionTransition(easing, duration, delay);

  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  const initial = { opacity: 0 };
  const animate = { opacity: 1 };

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
