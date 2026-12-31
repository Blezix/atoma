import ButtonBase from '@mui/material/ButtonBase';
import Drawer from '@mui/material/Drawer';
import Popover from '@mui/material/Popover';
import { styled } from '@mui/material/styles';

const EASE = 'cubic-bezier(.2, .8, .2, 1)';
const WIDTH = 240;
// Leaves the same space on both sides of an icon, so icons stay in place when the menu collapses.
const COLLAPSED_WIDTH = 63;

export const Root = styled('div')(({ theme }) => ({
  flexShrink: 0,
  position: 'sticky',
  top: 0,
  alignSelf: 'flex-start',
  width: WIDTH,
  height: '100dvh',
  zIndex: theme.zIndex.appBar,
  '&[data-collapsed]': { width: COLLAPSED_WIDTH },
  [theme.breakpoints.down('md')]: { display: 'none' },
}));

// Only this box animates its width. The root changes at once and `contain` keeps the rest of
// the page out of it, so a page with a big table is laid out once and not on every frame.
export const Panel = styled('div')({
  position: 'absolute',
  inset: '0 auto 0 0',
  width: WIDTH,
  contain: 'strict',
  display: 'flex',
  flexDirection: 'column',
  color: 'var(--atoma-palette-text-primary)',
  backgroundColor: 'var(--atoma-palette-background-paper)',
  borderRight: '1px solid var(--atoma-palette-divider)',
  transition: `width .24s ${EASE}`,
  '[data-collapsed] > &': { width: COLLAPSED_WIDTH },
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});

export const MobileDrawer = styled(Drawer)(({ theme }) => ({
  [theme.breakpoints.up('md')]: { display: 'none' },
  '& .MuiDrawer-paper': {
    width: 'min(300px, calc(100vw - 56px))',
    backgroundImage: 'none',
    borderRight: '1px solid var(--atoma-palette-divider)',
  },
}));

export const Header = styled('div')({
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
  gap: 8,
  minHeight: 56,
  padding: '8px 12px',
  overflow: 'hidden',
  '& > .atoma-sidebar-slot': { flex: '1 1 auto', minWidth: 0 },
});

export const Nav = styled('nav')({
  flex: '1 1 auto',
  minHeight: 0,
  padding: '4px 12px 12px',
  overflow: 'hidden auto',
  overscrollBehavior: 'contain',
  scrollbarWidth: 'thin',
  '[data-collapsed] &': { scrollbarWidth: 'none' },
});

export const Bottom = styled('div')({
  flexShrink: 0,
  padding: '8px 12px',
  overflow: 'hidden',
  borderTop: '1px solid var(--atoma-palette-divider)',
});

export const List = styled('ul')({ margin: 0, padding: 0, listStyle: 'none' });

export const Group = styled('div')({ '& + &': { marginTop: 12 } });

// Collapsed, the text gives way to a line of the same height and the icons do not move.
export const GroupLabel = styled('div')({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  height: 28,
  padding: '0 10px',
  fontSize: '0.75rem',
  fontWeight: 500,
  color: 'var(--atoma-palette-text-secondary)',
  '&::after': {
    content: '""',
    position: 'absolute',
    inset: '50% 8px auto',
    borderTop: '1px solid var(--atoma-palette-divider)',
    opacity: 0,
    transition: 'opacity .16s',
  },
  '[data-collapsed] &::after': { opacity: 1 },
});

/** Text that fades out when only icons fit. */
export const Fading = styled('span')({
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  transition: 'opacity .16s',
  '[data-collapsed] &': { opacity: 0 },
});

export const Row = styled(ButtonBase)({
  position: 'relative',
  display: 'flex',
  justifyContent: 'flex-start',
  gap: 10,
  width: '100%',
  height: 36,
  padding: '0 10px',
  overflow: 'hidden',
  borderRadius: 'var(--atoma-shape-borderRadius)',
  fontFamily: 'inherit',
  fontSize: '0.875rem',
  fontWeight: 500,
  textAlign: 'left',
  color: 'var(--atoma-palette-text-secondary)',
  transition: 'color .15s, background-color .15s',
  '&[data-sub]': { height: 32, paddingLeft: 38, fontSize: '0.8125rem' },
  '&[data-parent]': { color: 'var(--atoma-palette-text-primary)' },
  '@media (hover: hover)': {
    '&:hover': {
      color: 'var(--atoma-palette-text-primary)',
      backgroundColor: 'var(--atoma-palette-action-hover)',
    },
  },
  '&&[data-active]': {
    color: 'var(--atoma-palette-primary-softText)',
    backgroundColor: 'var(--atoma-palette-primary-soft)',
  },
  '&.Mui-focusVisible': {
    outline: '2px solid var(--atoma-palette-primary-text)',
    outlineOffset: -2,
  },
  '& .atoma-chevron': { flexShrink: 0, marginLeft: 'auto', transition: `transform .2s ${EASE}` },
  '&[aria-expanded="true"] .atoma-chevron': { transform: 'rotate(90deg)' },
  '[data-collapsed] & .atoma-chevron': { opacity: 0 },
  '@media (pointer: coarse)': { '&, &[data-sub]': { height: 44 } },
  '@media (prefers-reduced-motion: reduce)': { '& .atoma-chevron': { transition: 'none' } },
}) as typeof ButtonBase;

export const RowIcon = styled('span')({
  display: 'inline-flex',
  flexShrink: 0,
  '& svg': { width: 18, height: 18 },
});

export const Badge = styled('span')({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  minWidth: 20,
  height: 20,
  marginLeft: 'auto',
  padding: '0 6px',
  borderRadius: 10,
  fontSize: '0.6875rem',
  color: 'var(--atoma-palette-text-primary)',
  backgroundColor: 'var(--atoma-palette-action-selected)',
  // Collapsed, a dot on the icon says that there is something new.
  '[data-collapsed] &': {
    position: 'absolute',
    top: 7,
    left: 23,
    width: 8,
    minWidth: 0,
    height: 8,
    padding: 0,
    fontSize: 0,
    border: '1px solid var(--atoma-palette-background-paper)',
    backgroundColor: 'var(--atoma-palette-primary-main)',
  },
});

export const Submenu = styled(Popover)({
  '& .MuiPopover-paper': {
    minWidth: 180,
    maxWidth: 280,
    marginLeft: 12,
    padding: 4,
    backgroundImage: 'none',
    border: '1px solid var(--atoma-palette-divider)',
    borderRadius: 'calc(var(--atoma-shape-borderRadius) + 2px)',
    boxShadow: '0 12px 32px -8px rgba(0, 0, 0, .28)',
  },
  '& [data-sub]': { paddingLeft: 10 },
});
