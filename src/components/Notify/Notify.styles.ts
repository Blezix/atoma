import { keyframes, styled } from '@mui/material/styles';
import { CLOSE_MS } from './notify';

const EASE = 'cubic-bezier(.2, .8, .2, 1)';
const enter = keyframes({ from: { opacity: 0, transform: 'translateY(14px) scale(.98)' } });
const leave = keyframes({ to: { opacity: 0, transform: 'translateX(16px)' } });

export const Region = styled('div')(({ theme }) => ({
  position: 'fixed',
  right: 16,
  bottom: 16,
  zIndex: theme.zIndex.snackbar,
  width: 'min(360px, calc(100vw - 32px))',
  // Lets clicks through between and around the notifications.
  pointerEvents: 'none',
}));

// Moves to its new place on this element, so it does not clash with the animations of the paper.
export const Item = styled('div')({ paddingTop: 8 });

export const Paper = styled('div')({
  position: 'relative',
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  padding: '6px 6px 6px 12px',
  overflow: 'hidden',
  pointerEvents: 'auto',
  fontSize: '0.8125rem',
  lineHeight: 1.5,
  color: 'var(--atoma-palette-text-primary)',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  border: '1px solid var(--atoma-palette-divider)',
  borderRadius: 'calc(var(--atoma-shape-borderRadius) * 1.5)',
  boxShadow: '0 10px 28px -8px rgba(0, 0, 0, .24)',
  animation: `${enter} .24s ${EASE}`,
  '&[data-closing]': {
    pointerEvents: 'none',
    animation: `${leave} ${CLOSE_MS}ms ease-in forwards`,
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
    '&[data-closing]': { animation: 'none', visibility: 'hidden' },
  },
  // Everything is centered on the first line of text, which is as tall as a small button.
  '& > svg': { flexShrink: 0, marginTop: 8, color: 'var(--notify-color)' },
  '& > .MuiButton-root': { flexShrink: 0 },
});

export const Text = styled('div')({
  flex: '1 1 auto',
  minWidth: 0,
  maxHeight: '40vh',
  padding: '6px 0',
  overflowY: 'auto',
  overflowWrap: 'anywhere',
});

export const Message = styled('div')({ fontWeight: 500 });
export const Description = styled('div')({ color: 'var(--atoma-palette-text-secondary)' });

export const TimeLeft = styled('span')({
  position: 'absolute',
  left: 0,
  bottom: 0,
  width: '100%',
  height: 2,
  backgroundColor: 'var(--notify-color)',
  transformOrigin: 'left',
  '@media (prefers-reduced-motion: reduce)': { display: 'none' },
});
