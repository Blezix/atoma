import { styled } from '@mui/material/styles';

const column = {
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
  // Lets the content scroll while the header and footer stay in place.
  minHeight: 0,
} as const;

export const Body = styled('div')(column);
export const Form = styled('form')(column);

export const Header = styled('div')({
  display: 'flex',
  alignItems: 'flex-start',
  paddingRight: 10,
  '& > .MuiDialogTitle-root': { flex: '1 1 auto', minWidth: 0 },
  '& > :last-child': { marginTop: 9 },
});

export const ActionsStart = styled('div')({ display: 'flex', gap: 8, marginRight: 'auto' });
