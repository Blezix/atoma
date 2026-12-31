import Popover from '@mui/material/Popover';
import { styled } from '@mui/material/styles';
import { motion } from 'framer-motion';

export const Panel = styled(Popover)({
  '& .MuiPopover-paper': {
    display: 'flex',
    flexDirection: 'column',
    width: 280,
    maxHeight: 'min(440px, calc(100% - 32px))',
    marginTop: 4,
    backgroundImage: 'none',
    border: '1px solid var(--atoma-palette-divider)',
    borderRadius: 'calc(var(--atoma-shape-borderRadius) + 2px)',
    boxShadow: '0 12px 32px -8px rgba(0, 0, 0, .28)',
  },
});

export const Header = styled('div')({
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: 8,
  minHeight: 44,
  padding: '4px 6px 4px 14px',
  fontSize: '0.875rem',
  fontWeight: 500,
  borderBottom: '1px solid var(--atoma-palette-divider)',
  '& > span:first-of-type': {
    marginRight: 'auto',
    fontSize: '0.75rem',
    fontWeight: 400,
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--atoma-palette-text-secondary)',
  },
});

export const Search = styled('div')({ flexShrink: 0, padding: '8px 8px 0' });

export const Scroll = styled(motion.div)({
  minHeight: 0,
  padding: 4,
  overflow: 'hidden auto',
  overscrollBehavior: 'contain',
  '& ul': { margin: 0, padding: 0, listStyle: 'none' },
});

export const Row = styled('div')({
  display: 'flex',
  alignItems: 'center',
  minHeight: 34,
  paddingRight: 4,
  borderRadius: 'var(--atoma-shape-borderRadius)',
  fontSize: '0.8125rem',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  '& > label': {
    flex: '1 1 auto',
    display: 'flex',
    alignItems: 'center',
    minWidth: 0,
    cursor: 'pointer',
    '&[data-locked]': { cursor: 'default' },
  },
  '& .MuiCheckbox-root': { padding: 7 },
  '& > label > span:last-child': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  '@media (hover: hover)': {
    '&:hover': {
      backgroundImage:
        'linear-gradient(var(--atoma-palette-action-hover), var(--atoma-palette-action-hover))',
    },
  },
  '@media (pointer: coarse)': { minHeight: 44 },
});

export const Handle = styled('button')({
  display: 'inline-flex',
  flexShrink: 0,
  padding: 6,
  color: 'var(--atoma-palette-text-secondary)',
  background: 'none',
  border: 0,
  borderRadius: 'var(--atoma-shape-borderRadius)',
  cursor: 'grab',
  touchAction: 'none',
  '&:active': { cursor: 'grabbing' },
  '&:focus-visible': { outline: '2px solid var(--atoma-palette-primary-text)' },
  '& > svg': { width: 16, height: 16 },
  '@media (pointer: coarse)': { padding: 12 },
});
