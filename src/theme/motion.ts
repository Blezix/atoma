import type { Transition, Variants } from 'framer-motion';

export type MotionVariant = {
  initial: Record<string, number>;
  animate: Record<string, number>;
};

export type SpringName = 'gentle' | 'snappy' | 'bouncy';
export type DurationName = 'fast' | 'base' | 'slow';
export type EasingName = SpringName | 'linear';

export type MotionPresets = {
  fadeIn: MotionVariant;
  slideUp: MotionVariant;
  slideDown: MotionVariant;
  slideLeft: MotionVariant;
  slideRight: MotionVariant;
  scaleIn: MotionVariant;
  spring: Record<SpringName, Transition>;
  duration: Record<DurationName, number>;
};

export const motionPresets: MotionPresets = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  slideUp: {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  },
  slideDown: {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
  },
  slideLeft: {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
  },
  slideRight: {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
  },
  spring: {
    gentle: { type: 'spring', stiffness: 100, damping: 20 },
    snappy: { type: 'spring', stiffness: 300, damping: 25 },
    bouncy: { type: 'spring', stiffness: 400, damping: 15 },
  },
  duration: {
    fast: 0.15,
    base: 0.25,
    slow: 0.4,
  },
};

export function resolveTransition(
  easing: EasingName | undefined,
  duration: number | undefined,
  presets: MotionPresets,
): Transition {
  if (easing && easing !== 'linear') {
    return presets.spring[easing];
  }
  return { duration: duration ?? presets.duration.base, ease: 'linear' };
}

export function toVariants(variant: MotionVariant): Variants {
  return { initial: variant.initial, animate: variant.animate };
}
