import { styled } from '@mui/material/styles';

export const Root = styled('span')(({ theme }) => ({
  // A theme color sets these three inline, your own color sets a light and a dark version.
  '--status-main': 'var(--status-light-main, var(--atoma-palette-text-secondary))',
  '--status-soft': 'var(--status-light-soft, var(--atoma-palette-action-hover))',
  '--status-softText': 'var(--status-light-softText, var(--atoma-palette-text-secondary))',
  ...theme.applyStyles('dark', {
    '--status-main': 'var(--status-dark-main, var(--atoma-palette-text-secondary))',
    '--status-soft': 'var(--status-dark-soft, var(--atoma-palette-action-hover))',
    '--status-softText': 'var(--status-dark-softText, var(--atoma-palette-text-secondary))',
  }),
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  maxWidth: '100%',
  minWidth: 0,
  minHeight: '1.5em',
  fontSize: '0.8125rem',
  lineHeight: 1.5,
  verticalAlign: 'middle',
  '&[data-variant="soft"]': {
    height: 24,
    padding: '0 8px',
    borderRadius: 'var(--atoma-shape-borderRadius)',
    fontSize: '0.75rem',
    fontWeight: 500,
    color: 'var(--status-softText)',
    backgroundColor: 'var(--status-soft)',
    '&[aria-busy="true"]': { padding: 0, backgroundColor: 'transparent' },
  },
}));

export const Dot = styled('span')({
  flexShrink: 0,
  width: 7,
  height: 7,
  borderRadius: '50%',
  backgroundColor: 'var(--status-main)',
});

export const Text = styled('span')({
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
