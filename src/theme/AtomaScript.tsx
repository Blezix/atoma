import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { COLOR_MODE_ATTRIBUTE, COLOR_MODE_STORAGE_KEY } from './constants';

/** Sets the saved color mode before first paint. Render it first in `<body>` when using SSR. */
export function AtomaScript() {
  return (
    <InitColorSchemeScript attribute={COLOR_MODE_ATTRIBUTE} modeStorageKey={COLOR_MODE_STORAGE_KEY} />
  );
}
