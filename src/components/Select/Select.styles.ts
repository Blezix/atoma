import Chip from '@mui/material/Chip';
import Popper from '@mui/material/Popper';
import { keyframes, styled } from '@mui/material/styles';
import { Field } from '../Input/Input.styles';

export const SelectField = styled(Field)({
  '&:not([data-searchable="true"]):not(.Mui-disabled)': {
    '&, & .MuiInputBase-input': { cursor: 'pointer', caretColor: 'transparent' },
  },
  '& .MuiInputBase-input': { textOverflow: 'ellipsis' },
  '& .atoma-chevron': { margin: '0 9px 0 4px', transition: 'transform .15s' },
  '&[data-open="true"] .atoma-chevron': { transform: 'rotate(180deg)' },
  // Tags wrap to new lines, so the buttons are taken out of the flow.
  '&[data-multiple="true"]': {
    flexWrap: 'wrap',
    gap: 4,
    padding: '3px 32px 3px 6px',
    '&[data-clearable="true"]': { paddingRight: 60 },
    '& .MuiInputBase-input': {
      flex: 1,
      width: 0,
      minWidth: 24,
      height: 'calc(var(--field-height) - 12px)',
      padding: '0 6px',
    },
    '& [data-side="end"]': { position: 'absolute', top: 3, right: 0 },
    '& .atoma-chevron': { margin: 'calc((var(--field-height) - 24px) / 2) 9px' },
  },
  '@media (prefers-reduced-motion: reduce)': { '& .atoma-chevron': { transition: 'none' } },
});

export const Tag = styled(Chip)({
  height: 'calc(var(--field-height) - 12px)',
  maxWidth: '100%',
  borderRadius: 'var(--atoma-shape-borderRadius)',
  fontSize: '0.8125rem',
  '&.Mui-focusVisible': {
    outline: '2px solid var(--atoma-palette-primary-text)',
    outlineOffset: 1,
  },
  '& .MuiChip-deleteIcon': { width: 14, height: 14, color: 'inherit', opacity: 0.6 },
  '& .MuiChip-deleteIcon:hover': { color: 'inherit', opacity: 1 },
});

const open = keyframes({ from: { opacity: 0, transform: 'translateY(-4px)' } });

export const Popup = styled(Popper)({ zIndex: 'var(--atoma-zIndex-modal, 1300)' });

export const Panel = styled('div')({
  overflow: 'hidden',
  border: '1px solid var(--atoma-palette-divider)',
  borderRadius: 'calc(var(--atoma-shape-borderRadius) + 2px)',
  color: 'var(--atoma-palette-text-primary)',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  boxShadow: '0 12px 32px -8px rgba(0, 0, 0, .28)',
  fontFamily: 'var(--atoma-font-family, inherit)',
  fontSize: '0.8125rem',
  animation: `${open} .14s ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});

export const Listbox = styled('ul')({
  maxHeight: 288,
  margin: 0,
  padding: 4,
  overflowY: 'auto',
  listStyle: 'none',
});

export const Option = styled('li')({
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  minHeight: 34,
  padding: '6px 10px',
  borderRadius: 'var(--atoma-shape-borderRadius)',
  lineHeight: 1.4,
  cursor: 'pointer',
  '&.Mui-focused': { backgroundColor: 'var(--atoma-palette-action-hover)' },
  '&.Mui-focusVisible': {
    outline: '2px solid var(--atoma-palette-primary-text)',
    outlineOffset: -2,
  },
  '&[aria-selected="true"]': { fontWeight: 500 },
  '&[aria-disabled="true"]': { opacity: 0.45, cursor: 'default' },
  '& > .atoma-check': {
    flexShrink: 0,
    width: 16,
    height: 16,
    marginLeft: 'auto',
    color: 'var(--atoma-palette-primary-text)',
  },
  '@media (pointer: coarse)': { minHeight: 44, fontSize: '1rem' },
});

export const Empty = styled('div')({
  padding: '10px 14px',
  color: 'var(--atoma-palette-text-secondary)',
});
