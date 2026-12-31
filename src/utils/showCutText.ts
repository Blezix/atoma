import type { MouseEvent } from 'react';

/** For `onMouseEnter`: a native tooltip with the full text, only when it does not fit. */
export const showCutText = ({ currentTarget }: MouseEvent<HTMLElement>) => {
  const cut = currentTarget.scrollWidth > currentTarget.clientWidth;
  currentTarget.title = cut ? (currentTarget.textContent ?? '') : '';
};
