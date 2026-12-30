import MuiIconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';

const EASE = 'cubic-bezier(.2, .8, .2, 1)';

export const Toggle = styled(MuiIconButton)({
  width: 32,
  height: 32,
  padding: 0,
  borderRadius: 'var(--atoma-shape-borderRadius)',
  color: 'var(--atoma-palette-text-secondary)',
  '&.Mui-focusVisible': { outline: '2px solid var(--atoma-palette-primary-text)' },
  '& svg': { width: 18, height: 18, transition: `transform .26s ${EASE}` },
  '&[aria-expanded="true"] svg': { transform: 'rotate(180deg)' },
  '@media (prefers-reduced-motion: reduce)': { '& svg': { transition: 'none' } },
});

const closed = { gridTemplateRows: '0fr', opacity: 0 };

// The row goes between 0 and the content height, so nothing has to be measured in JS.
export const Body = styled('div')({
  display: 'grid',
  // Clipped here, because the row itself grows slower than this box.
  overflow: 'hidden',
  ...closed,
  visibility: 'hidden',
  // Hidden only after closing ends, which also takes the content out of the tab order.
  transition: `grid-template-rows .26s ${EASE}, opacity .2s ease-out, visibility 0s .26s`,
  '&[data-open="true"]': {
    gridTemplateRows: '1fr',
    opacity: 1,
    // Not `visible`: an open card nested in a closed one has to stay hidden.
    visibility: 'inherit',
    transition: `grid-template-rows .26s ${EASE}, opacity .26s ease-out`,
  },
  // Content that mounts on the first expand has no closed state to start from.
  '@starting-style': { '&[data-open="true"][data-animate="true"]': closed },
  '@media (prefers-reduced-motion: reduce)': { '&&': { transition: 'none' } },
});

export const BodyInner = styled('div')({ minWidth: 0, minHeight: 0 });
