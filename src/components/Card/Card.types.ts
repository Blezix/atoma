import type { CardProps as MuiCardProps } from '@mui/material/Card';
import type { ReactNode } from 'react';

export type CardOwnProps = {
  loading?: boolean;
  title?: ReactNode;
  subheader?: ReactNode;
  avatar?: ReactNode;
  headerAction?: ReactNode;
  image?: string;
  imageAlt?: string;
  imageHeight?: number;
  actions?: ReactNode;
  /**
   * Skeleton for the content area while loading. Defaults to three text lines.
   * Pass `null` to keep children mounted and let Atoma children skeletonize
   * themselves via LoadingContext.
   */
  contentSkeleton?: ReactNode;
};

// MUI Card inherits the HTML `title` attribute (string); ours is ReactNode.
export type CardProps = Omit<MuiCardProps, 'title'> & CardOwnProps;
