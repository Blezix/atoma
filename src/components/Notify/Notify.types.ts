import type { ReactNode } from 'react';

export type NotifyColor = 'success' | 'error' | 'warning' | 'info';

export type NotifyOptions = {
  description?: ReactNode;
  /** One button, such as undo. Clicking it closes the notification too. */
  action?: { label: ReactNode; onClick: () => void };
  /** In milliseconds: 5000 by default, 10000 for errors. `null` keeps it until it is closed. */
  duration?: number | null;
};

/** Returns an id for `notify.close`. */
export type NotifyFunction = (message: ReactNode, options?: NotifyOptions) => number;

export type Notification = NotifyOptions & {
  id: number;
  color: NotifyColor;
  message: ReactNode;
  /** Goes up when the same message comes again, which restarts the countdown. */
  repeats: number;
  closing: boolean;
};
