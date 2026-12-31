import { styled } from '@mui/material/styles';

export const Root = styled('div')({ display: 'flex', minHeight: '100dvh' });

export const Column = styled('div')({
  flex: '1 1 auto',
  display: 'flex',
  flexDirection: 'column',
  // Lets a wide table scroll inside the page instead of stretching it.
  minWidth: 0,
});

export const Bar = styled('header')(({ theme }) => ({
  position: 'sticky',
  top: 0,
  // Under the menu, which for a moment covers this bar while it collapses.
  zIndex: `calc(${theme.zIndex.appBar} - 1)`,
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: 8,
  // As tall as the header of the menu.
  height: 56,
  padding: '0 24px',
  color: 'var(--atoma-palette-text-primary)',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  borderBottom: '1px solid var(--atoma-palette-divider)',
  [theme.breakpoints.down('md')]: { padding: '0 12px' },
}));

export const MenuButton = styled('div')(({ theme }) => ({
  display: 'none',
  [theme.breakpoints.down('md')]: { display: 'flex' },
}));

export const Start = styled('div')({
  flex: '1 1 auto',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  minWidth: 0,
});

export const End = styled('div')({
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 4,
});

export const Main = styled('main')(({ theme }) => ({
  flex: '1 1 auto',
  padding: 24,
  [theme.breakpoints.down('md')]: { padding: 16 },
}));
