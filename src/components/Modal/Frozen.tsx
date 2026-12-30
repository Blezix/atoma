import { memo, type ReactNode } from 'react';

type FrozenProps = { open: boolean; children: ReactNode };

/**
 * Keeps the last content while the window fades out. The parent has often cleared
 * its data by then, so the title and text would change right before disappearing.
 */
export const Frozen = memo(
  function Frozen({ children }: FrozenProps) {
    return children;
  },
  (_prev, next) => !next.open,
);
