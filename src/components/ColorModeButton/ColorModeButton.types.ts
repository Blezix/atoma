import type { IconButtonProps } from '../IconButton';

export type ColorModeButtonProps = Omit<IconButtonProps, 'icon' | 'label'> & {
  label?: string;
};
