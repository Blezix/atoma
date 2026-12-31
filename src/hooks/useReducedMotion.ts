import useMediaQuery from '@mui/material/useMediaQuery';

/** `false` on the server and while hydrating, so the markup may depend on it. */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
