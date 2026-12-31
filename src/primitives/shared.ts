import type { ReactNode } from 'react';
import { useReducedMotion, type Transition } from 'framer-motion';
import { useTheme } from '@mui/material/styles';
import type { AtomaTheme } from '../theme/theme';
import { resolveTransition, type EasingName } from '../theme/motion';

export type PrimitiveTrigger = 'mount' | 'scroll' | 'manual';

export type PrimitiveProps = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  easing?: EasingName;
  once?: boolean;
  trigger?: PrimitiveTrigger;
  disabled?: boolean;
  className?: string;
};

export function useMotionTransition(
  easing: EasingName | undefined,
  duration: number | undefined,
  delay: number | undefined,
): Transition {
  const theme = useTheme<AtomaTheme>();
  // The server does not know this setting. Different markup would not hydrate and could leave
  // the content invisible, so only the time changes.
  const reduced = useReducedMotion();
  if (reduced) return { duration: 0 };

  const base = resolveTransition(easing, duration, theme.motion);
  return delay !== undefined ? { ...base, delay } : base;
}
