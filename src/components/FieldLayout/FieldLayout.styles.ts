import MuiSkeleton from '@mui/material/Skeleton';
import { styled } from '@mui/material/styles';

export const Wrapper = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  minWidth: 0,
});

export const Label = styled('label')({
  alignSelf: 'flex-start',
  fontSize: '0.8125rem',
  fontWeight: 500,
  lineHeight: 1.4,
  color: 'var(--atoma-palette-text-secondary)',
});

export const RequiredMark = styled('span')({
  marginLeft: 3,
  color: 'var(--atoma-palette-error-text)',
});

export const FieldBox = styled('div')({
  position: 'relative',
  '&[data-loading="true"] .MuiInputBase-root': { visibility: 'hidden' },
});

export const Skeleton = styled(MuiSkeleton)({ position: 'absolute', inset: 0, height: 'auto' });

export const Message = styled('div')({
  fontSize: '0.75rem',
  lineHeight: 1.4,
  color: 'var(--atoma-palette-text-secondary)',
  '&[data-error="true"]': { color: 'var(--atoma-palette-error-text)' },
});
