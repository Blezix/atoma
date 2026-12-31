import { styled } from '@mui/material/styles';

// Follows the width of the table and not of the window, so a table in a narrow column works too.
const NARROW = '@container atoma-table (max-width: 600px)';
const WIDE = '@container atoma-table not (max-width: 600px)';

export const Root = styled('div')({
  container: 'atoma-table / inline-size',
  width: '100%',
  minWidth: 0,
  overflow: 'hidden',
  color: 'var(--atoma-palette-text-primary)',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  border: '1px solid var(--atoma-palette-divider)',
  borderRadius: 'calc(var(--atoma-shape-borderRadius) * 1.5)',
});

export const Toolbar = styled('div')({
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '12px 16px',
  borderBottom: '1px solid var(--atoma-palette-divider)',
});

export const ToolbarContent = styled('div')({
  flex: '1 1 auto',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  minWidth: 0,
});

export const Scroller = styled('div')({ overflowX: 'auto' });

// One set of styles for the whole table: a styled component in every cell is slow in long tables.
export const Table = styled('table')({
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.875rem',
  lineHeight: 1.4,

  '& > * > tr > *': {
    width: 'var(--column-width)',
    padding: '4px 12px',
    textAlign: 'left',
    whiteSpace: 'nowrap',
    '&:first-of-type': { paddingLeft: 16 },
    '&:last-child': { paddingRight: 16 },
    '&[data-align="center"]': { textAlign: 'center' },
    '&[data-align="right"]': { textAlign: 'right', fontVariantNumeric: 'tabular-nums' },
    '&[data-cell="select"], &[data-cell="actions"]': { width: 1 },
    '&[data-cell="select"]': { paddingRight: 0, '& .MuiCheckbox-root': { margin: '-9px' } },
    '&[data-cell="filler"]': { display: 'none' },
  },

  '& > thead > tr > th': {
    position: 'relative',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    height: 40,
    fontSize: '0.75rem',
    fontWeight: 500,
    color: 'var(--atoma-palette-text-secondary)',
    borderBottom: '1px solid var(--atoma-palette-divider)',
  },
  '& > thead button': {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    maxWidth: 'calc(100% + 12px)',
    margin: '0 -6px',
    padding: '4px 6px',
    font: 'inherit',
    color: 'inherit',
    background: 'none',
    border: 0,
    borderRadius: 'var(--atoma-shape-borderRadius)',
    cursor: 'pointer',
    '&:focus-visible': {
      outline: '2px solid var(--atoma-palette-primary-text)',
      outlineOffset: -2,
    },
    '& > span': { overflow: 'hidden', textOverflow: 'ellipsis' },
    '& > svg': {
      flexShrink: 0,
      width: 14,
      height: 14,
      opacity: 0,
      transition: 'opacity .15s, transform .2s cubic-bezier(.2, .8, .2, 1)',
      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
    },
    '@media (hover: hover)': {
      '&:hover': { color: 'var(--atoma-palette-text-primary)', '& > svg': { opacity: 0.5 } },
    },
  },
  // The arrow stays on the inner side, so the header lines up with the numbers.
  '& > thead [data-align="right"] button': { flexDirection: 'row-reverse' },
  '& > thead [aria-sort="ascending"], & > thead [aria-sort="descending"]': {
    '&, & > button': { color: 'var(--atoma-palette-text-primary)' },
    '& > button > svg, & > button:hover > svg': { opacity: 1 },
  },
  '& > thead [aria-sort="descending"] > button > svg': { transform: 'rotate(180deg)' },

  '& > thead [data-resize]': {
    position: 'absolute',
    inset: '0 0 0 auto',
    width: 9,
    cursor: 'col-resize',
    touchAction: 'none',
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: '10px 0 10px auto',
      width: 2,
      backgroundColor: 'var(--atoma-palette-divider)',
      opacity: 0,
      transition: 'opacity .15s',
    },
    '&:hover::after, &:active::after': {
      opacity: 1,
      backgroundColor: 'var(--atoma-palette-primary-main)',
    },
    '@media (pointer: coarse)': { width: 16, '&::after': { opacity: 1 } },
  },
  '& > thead:hover [data-resize]::after': { opacity: 1 },

  // Once a width is set, every column has one and the filler takes the space that is left.
  [WIDE]: {
    '&[data-resized]': {
      tableLayout: 'fixed',
      '& > thead > tr > [data-column]': { width: 'var(--column-width, 160px)' },
      '& > thead > tr > [data-cell="select"]': { width: 36 },
      '& > thead > tr > [data-cell="actions"]': { width: 60 },
      '& > * > tr > [data-cell="filler"]': {
        display: 'table-cell',
        width: 'auto',
        padding: 0,
      },
      '& > tbody > tr > td': { maxWidth: 'none' },
    },
  },

  // The delay keeps quick responses from flashing.
  '& > tbody': { transition: 'opacity .2s .1s', '&[data-busy]': { opacity: 0.5 } },
  '& > tbody > tr + tr': { borderTop: '1px solid var(--atoma-palette-divider)' },
  '& > tbody > tr > td': {
    height: 44,
    maxWidth: 'var(--column-width, 360px)',
    '&[data-cell="title"], &[data-label]': { overflow: 'hidden', textOverflow: 'ellipsis' },
    '&[data-cell="empty"]': {
      maxWidth: 'none',
      padding: '40px 16px',
      textAlign: 'center',
      whiteSpace: 'normal',
      color: 'var(--atoma-palette-text-secondary)',
    },
  },
  '& > tbody > tr[data-href]': { cursor: 'pointer' },
  '@media (hover: hover)': {
    '& > tbody > tr[data-row]:hover': { backgroundColor: 'var(--atoma-palette-action-hover)' },
  },
  '& > tbody > tr[data-selected]': {
    '&, &:hover': { backgroundColor: 'var(--atoma-palette-primary-soft)' },
  },

  [NARROW]: {
    '&, & > thead, & > tbody': { display: 'block' },

    // Only the controls are left of the header: select all and sorting.
    '& > thead:not([data-controls])': { display: 'none' },
    '& > thead > tr': {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      height: 44,
      padding: '0 16px',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      borderBottom: '1px solid var(--atoma-palette-divider)',
    },
    '& > thead > tr > th': {
      flexShrink: 0,
      display: 'none',
      width: 'auto',
      height: 'auto',
      '&, &:first-of-type, &:last-child': { padding: 0 },
      border: 0,
      '&[aria-sort], &[data-cell="select"]': { display: 'block' },
      '&[data-cell="select"]': { width: 32 },
    },
    '& > thead button': { minHeight: 36 },
    '& > thead [data-resize]': { display: 'none' },
    '& > thead [data-align="right"] button': { flexDirection: 'row' },

    '& > tbody > tr': {
      position: 'relative',
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '4px 16px',
      padding: '12px 16px',
      '&[data-selectable]': { paddingLeft: 64 },
      '&[data-actions]': { paddingRight: 56 },
    },
    '& > tbody > tr > td': {
      display: 'flex',
      gap: 6,
      width: 'auto',
      minWidth: 0,
      maxWidth: '100%',
      height: 'auto',
      '&, &:first-of-type, &:last-child': { padding: 0 },
      whiteSpace: 'normal',
      overflowWrap: 'anywhere',
      textAlign: 'left',
      fontSize: '0.8125rem',
      '&[data-label]::before': {
        content: 'attr(data-label)',
        flexShrink: 0,
        color: 'var(--atoma-palette-text-secondary)',
      },
      '&[data-cell="title"]': { flex: '1 1 100%', fontSize: '0.875rem', fontWeight: 500 },
      '&[data-cell="select"]': { position: 'absolute', top: 12, left: 16, width: 'auto' },
      '&[data-cell="actions"]': { position: 'absolute', top: 6, right: 12, width: 'auto' },
      '&[data-cell="empty"]': { flex: 1, justifyContent: 'center', padding: '28px 0' },
      '&[data-phone="false"]': { display: 'none' },
    },
  },
});

export const Footer = styled('div')({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '8px 16px',
  minHeight: 48,
  padding: '8px 16px',
  fontSize: '0.8125rem',
  fontVariantNumeric: 'tabular-nums',
  color: 'var(--atoma-palette-text-secondary)',
  borderTop: '1px solid var(--atoma-palette-divider)',
  '& > .MuiPagination-root': { marginLeft: 'auto' },
});

export const PageSize = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  '& .MuiInputBase-root': { width: 72 },
  '@media (pointer: coarse)': { '& .MuiInputBase-root': { width: 88 } },
});

export const HiddenText = styled('span')({
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});
