import { useState } from 'react';

/** `true` once the value has changed since mount, so entry animations skip the first render. */
export function useChanged(value: unknown) {
  const [initial] = useState(value);
  const [changed, setChanged] = useState(false);
  if (!changed && !Object.is(value, initial)) setChanged(true);
  return changed;
}
