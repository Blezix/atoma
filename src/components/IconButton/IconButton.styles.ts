import MuiButton from '@mui/material/Button';
import { styled } from '@mui/material/styles';

export const Wrapper = styled('span')({ display: 'inline-flex', flexShrink: 0 });

export const Icon = styled('span')({
  display: 'inline-flex',
  transition: 'opacity .15s',
  '& svg': { width: 'var(--icon-size)', height: 'var(--icon-size)' },
});

export const Root = styled(MuiButton)({
  '--icon-size': '18px',
  width: 38,
  minWidth: 0,
  padding: 0,
  '&.MuiButton-sizeSmall': { '--icon-size': '16px', width: 32 },
  '&.MuiButton-sizeLarge': { '--icon-size': '20px', width: 44 },
  '&[aria-busy="true"] .atoma-icon': { opacity: 0 },
  '&[data-neutral="true"]': {
    '--button-shadow': 'color-mix(in srgb, var(--atoma-palette-text-primary) 12%, transparent)',
    '--variant-textColor': 'var(--atoma-palette-text-secondary)',
    '--variant-outlinedColor': 'var(--atoma-palette-text-secondary)',
    '--variant-containedColor': 'var(--atoma-palette-text-primary)',
    color: 'var(--atoma-palette-text-secondary)',
    borderColor: 'var(--atoma-palette-divider)',
    '&.MuiButton-contained, &:hover': { color: 'var(--atoma-palette-text-primary)' },
  },
}) as typeof MuiButton;
