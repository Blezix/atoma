export const radii = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 9999,
} as const;

export const spacing = {
  unit: 8,
} as const;

export type Radii = typeof radii;
export type Spacing = typeof spacing;
