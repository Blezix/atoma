import type { CardProps as MuiCardProps } from '@mui/material/Card';
import type { ReactNode } from 'react';

export type CollapsibleCardOwnProps = {
  loading?: boolean;
  title?: ReactNode;
  subheader?: ReactNode;
  avatar?: ReactNode;
  actions?: ReactNode;
  /** Same semantics as Card: defaults to three text lines, `null` keeps children mounted. */
  contentSkeleton?: ReactNode;
  /** Initial state when uncontrolled. */
  defaultExpanded?: boolean;
  /** Controlled expanded state; pair with onExpandedChange. */
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
};

// MUI Card inherits the HTML `title` attribute (string); ours is ReactNode.
export type CollapsibleCardProps = Omit<MuiCardProps, 'title'> & CollapsibleCardOwnProps;
