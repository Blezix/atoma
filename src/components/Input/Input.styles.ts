import InputBase from '@mui/material/InputBase';
import { styled } from '@mui/material/styles';

const accent = (percent: number) =>
  `color-mix(in srgb, var(--field-accent) ${percent}%, transparent)`;

export const Field = styled(InputBase)({
  '--field-height': '38px',
  '--field-accent': 'var(--atoma-palette-primary-text)',
  width: '100%',
  minHeight: 'var(--field-height)',
  padding: 0,
  fontSize: '0.875rem',
  border: '1px solid var(--atoma-palette-divider)',
  borderRadius: 'var(--atoma-shape-borderRadius)',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  transition: 'border-color .12s, box-shadow .15s',
  '&[data-size="small"]': { '--field-height': '32px', fontSize: '0.8125rem' },
  '&[data-size="large"]': { '--field-height': '44px', fontSize: '0.9375rem' },
  // iOS zooms the page in when a focused field has text below 16px.
  '@media (pointer: coarse)': { '&&': { fontSize: '1rem' } },
  '&:hover:not(.Mui-disabled)': {
    borderColor: 'color-mix(in srgb, var(--atoma-palette-text-primary) 35%, transparent)',
  },
  '&.Mui-error': { '--field-accent': 'var(--atoma-palette-error-text)' },
  '&.Mui-error, &.Mui-focused': { '&&': { borderColor: 'var(--field-accent)' } },
  '&.Mui-focused': { boxShadow: `0 0 0 3px ${accent(20)}` },
  '&.Mui-disabled': { backgroundColor: 'var(--atoma-palette-action-hover)' },
  '& .MuiInputBase-input': {
    boxSizing: 'border-box',
    height: 'calc(var(--field-height) - 2px)',
    padding: '0 12px',
    borderRadius: 'inherit',
    '&.Mui-disabled': { WebkitTextFillColor: 'var(--atoma-palette-text-secondary)' },
  },
  '& textarea.MuiInputBase-input': {
    height: 'auto',
    padding: 'calc((var(--field-height) - 2px - 1.5em) / 2) 12px',
    lineHeight: 1.5,
  },
  // Buttons inside the field must fit between its borders.
  '& .MuiButton-root': { minHeight: 0, height: 'calc(var(--field-height) - 8px)' },
  '& .MuiButton-root:has(> .atoma-icon)': { width: 'calc(var(--field-height) - 8px)' },
});

export const Adornment = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: 2,
  color: 'var(--atoma-palette-text-secondary)',
  // Clicks fall through to the field and focus it.
  pointerEvents: 'none',
  '& button, & a': { pointerEvents: 'auto' },
  '& > svg': { width: 16, height: 16 },
  '&[data-side="start"]': { paddingLeft: 12, marginRight: -4 },
  '&[data-side="end"]': { paddingRight: 12, marginLeft: -4 },
  '&[data-side="end"]:has(.MuiButton-root)': { paddingRight: 3 },
});
