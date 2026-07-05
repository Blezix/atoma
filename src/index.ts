// Components
export { Button, Card, CollapsibleCard } from './components';
export type {
  ButtonProps,
  ButtonOwnProps,
  CardProps,
  CardOwnProps,
  CollapsibleCardProps,
  CollapsibleCardOwnProps,
} from './components';

// Primitives
export { FadeIn, SlideIn, ScaleIn, AnimateHeight } from './primitives';
export type {
  FadeInProps,
  SlideInProps,
  SlideDirection,
  ScaleInProps,
  AnimateHeightProps,
  PrimitiveProps,
  PrimitiveTrigger,
} from './primitives';

// Theme
export {
  ThemeProvider,
  atomaTheme,
  motionPresets,
  resolveTransition,
  toVariants,
  radii,
  spacing,
} from './theme';
export type {
  AtomaTheme,
  ThemeProviderProps,
  MotionPresets,
  MotionVariant,
  SpringName,
  DurationName,
  EasingName,
  Radii,
  Spacing,
} from './theme';

// Context
export { LoadingContext, LoadingProvider, useLoading } from './context';
export type { LoadingProviderProps } from './context';

// Hooks
export { useReducedMotion } from './hooks';

// Utils
export { Slot } from './utils';
export type { SlotProps } from './utils';

// Types
export type { OptionState, DataListProps } from './types/common';
