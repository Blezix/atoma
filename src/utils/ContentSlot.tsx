import type { ReactNode } from 'react';
import Skeleton from '@mui/material/Skeleton';
import { Slot } from './Slot';

const skeletonFallback = (
  <>
    <Skeleton variant="text" />
    <Skeleton variant="text" />
    <Skeleton variant="text" width="60%" />
  </>
);

type ContentSlotProps = {
  loading: boolean;
  skeleton?: ReactNode;
  children: ReactNode;
};

export function ContentSlot({ loading, skeleton, children }: ContentSlotProps) {
  // Explicit opt-out: children stay mounted and skeletonize via LoadingContext.
  if (skeleton === null) return children;

  return (
    <Slot loading={loading} skeleton={skeleton ?? skeletonFallback}>
      {children}
    </Slot>
  );
}
