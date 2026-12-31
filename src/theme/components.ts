import { keyframes, type ThemeOptions } from '@mui/material/styles';

const paletteColors = ['primary', 'secondary', 'success', 'warning', 'error', 'info'] as const;
const shade = (color: string, name: string) => `var(--atoma-palette-${color}-${name})`;
const fade = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

const EASE = 'cubic-bezier(.2, .8, .2, 1)';
const restingShadow = '0 1px 2px var(--button-shadow), inset 0 1px 0 rgba(255, 255, 255, .14)';

const dialogIn = keyframes({ from: { opacity: 0, transform: 'translateY(8px) scale(.96)' } });

// `main` can be too light to read as text, so links and buttons without a fill use `text`.
export const components: ThemeOptions['components'] = {
  MuiLink: {
    variants: paletteColors.map((color) => ({
      props: { color },
      style: { color: shade(color, 'text') },
    })),
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        padding: '5px 8px',
        fontSize: '0.75rem',
        fontWeight: 500,
        color: 'var(--atoma-palette-background-default)',
        backgroundColor: 'var(--atoma-palette-text-primary)',
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        border: '1px solid var(--atoma-palette-divider)',
        borderRadius: 'calc(var(--atoma-shape-borderRadius) * 1.5)',
      },
    },
    variants: [
      {
        // Cards that ask for an elevation keep the MUI shadow.
        props: ({ elevation, raised }) => elevation === undefined && !raised,
        style: { boxShadow: '0 1px 2px rgba(0, 0, 0, .05)', backgroundImage: 'none' },
      },
    ],
  },
  MuiCardHeader: {
    styleOverrides: {
      root: { padding: '14px 16px' },
      title: { fontSize: '0.9375rem', fontWeight: 500, lineHeight: 1.4 },
      subheader: { fontSize: '0.8125rem', lineHeight: 1.4 },
      avatar: { marginRight: 12 },
      content: { minWidth: 0 },
      // A button in the corner does not make the header taller than its text.
      action: { alignSelf: 'center', margin: '-6px -6px -6px 12px' },
    },
  },
  MuiCardContent: {
    styleOverrides: { root: { padding: 16, '&:last-child': { paddingBottom: 16 } } },
  },
  MuiCardActions: { styleOverrides: { root: { padding: '0 16px 16px' } } },
  MuiDialog: {
    styleOverrides: {
      paper: {
        backgroundImage: 'none',
        animation: `${dialogIn} .22s ${EASE}`,
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
        '&:not(.MuiDialog-paperFullScreen)': {
          border: '1px solid var(--atoma-palette-divider)',
          borderRadius: 'calc(var(--atoma-shape-borderRadius) * 2)',
          boxShadow: '0 16px 40px -12px rgba(0, 0, 0, .28)',
          '@media (max-width: 600px)': {
            width: 'calc(100% - 32px)',
            maxWidth: 'calc(100% - 32px)',
            maxHeight: 'calc(100% - 32px)',
            margin: 16,
          },
        },
      },
    },
  },
  MuiDialogTitle: {
    styleOverrides: {
      root: {
        padding: '14px 16px',
        fontSize: '1rem',
        fontWeight: 500,
        lineHeight: 1.4,
        overflowWrap: 'anywhere',
      },
    },
  },
  MuiDialogContent: {
    styleOverrides: {
      root: { padding: 16 },
      dividers: { padding: 16, '&:last-child': { borderBottom: 0 } },
    },
  },
  MuiDialogActions: { styleOverrides: { root: { padding: '12px 16px' } } },
  MuiMenu: {
    styleOverrides: {
      paper: {
        minWidth: 180,
        marginTop: 4,
        backgroundImage: 'none',
        border: '1px solid var(--atoma-palette-divider)',
        borderRadius: 'calc(var(--atoma-shape-borderRadius) + 2px)',
        boxShadow: '0 12px 32px -8px rgba(0, 0, 0, .28)',
      },
      list: { padding: 4 },
    },
  },
  MuiMenuItem: {
    defaultProps: { disableRipple: true },
    styleOverrides: {
      root: {
        gap: 10,
        padding: '6px 10px',
        borderRadius: 'var(--atoma-shape-borderRadius)',
        fontSize: '0.8125rem',
        lineHeight: 1.4,
        // Twice, because MUI resets the height on wider screens.
        '&&': { minHeight: 34, '@media (pointer: coarse)': { minHeight: 44 } },
        '& > svg': { flexShrink: 0, width: 16, height: 16 },
      },
    },
  },
  MuiCheckbox: {
    defaultProps: { disableRipple: true },
    styleOverrides: {
      root: {
        '&:hover': { backgroundColor: 'transparent' },
        '&.Mui-focusVisible > svg': {
          outline: '2px solid var(--atoma-palette-primary-text)',
          borderRadius: 'var(--atoma-shape-borderRadius)',
        },
      },
    },
  },
  MuiPagination: { defaultProps: { shape: 'rounded' } },
  MuiPaginationItem: {
    styleOverrides: {
      root: {
        '&.Mui-selected, &.Mui-selected:hover': {
          color: 'var(--atoma-palette-primary-softText)',
          backgroundColor: 'var(--atoma-palette-primary-soft)',
        },
        '&.Mui-focusVisible': { outline: '2px solid var(--atoma-palette-primary-text)' },
      },
    },
  },
  MuiButton: {
    defaultProps: { disableRipple: true },
    variants: [
      {
        props: {},
        style: {
          minHeight: 38,
          padding: '4px 14px',
          overflow: 'hidden',
          fontSize: '0.875rem',
          lineHeight: 1.4,
          transition: `background-color .15s ${EASE}, border-color .15s, color .15s, box-shadow .2s, opacity .15s, transform .12s ${EASE}`,
          '&:active': { transform: 'scale(var(--button-press-scale, .97))' },
          '&.Mui-focusVisible': {
            outline: '2px solid var(--variant-textColor, currentColor)',
            outlineOffset: 2,
          },
          '&.Mui-disabled': { opacity: 0.45 },
          // A busy button is disabled too, but it should not look unavailable.
          '&.Mui-disabled[aria-busy="true"]': { opacity: 1 },
        },
      },
      {
        props: { size: 'small' },
        style: { minHeight: 32, padding: '2px 10px', fontSize: '0.8125rem' },
      },
      {
        props: { size: 'large' },
        style: { minHeight: 44, padding: '6px 18px', fontSize: '0.9375rem' },
      },
      {
        props: { variant: 'contained' },
        style: {
          boxShadow: restingShadow,
          '&:hover': {
            boxShadow: '0 6px 16px -4px var(--button-shadow)',
            '@media (hover: none)': { boxShadow: restingShadow },
          },
          '&:active, &.Mui-focusVisible': { boxShadow: restingShadow },
          '&.Mui-disabled': {
            color: 'var(--variant-containedColor)',
            backgroundColor: 'var(--variant-containedBg)',
            boxShadow: 'none',
          },
        },
      },
      {
        props: { variant: 'outlined' },
        style: {
          backgroundColor: 'var(--variant-outlinedBg, var(--atoma-palette-background-paper))',
          '&.Mui-disabled': {
            color: 'var(--variant-outlinedColor)',
            borderColor: 'var(--variant-outlinedBorder, currentColor)',
          },
        },
      },
      {
        props: { variant: 'text' },
        style: { '&.Mui-disabled': { color: 'var(--variant-textColor)' } },
      },
      ...paletteColors.map((color) => ({
        props: { color },
        style: {
          '--button-shadow': fade(shade(color, 'main'), 30),
          '--variant-textColor': shade(color, 'text'),
          '--variant-outlinedColor': shade(color, 'text'),
          '--variant-outlinedBorder': fade(shade(color, 'text'), 35),
          '@media (hover: hover)': {
            '&:hover': {
              '--variant-textColor': shade(color, 'softText'),
              '--variant-textBg': shade(color, 'soft'),
              '--variant-outlinedColor': shade(color, 'softText'),
              '--variant-outlinedBg': shade(color, 'soft'),
              '--variant-outlinedBorder': fade(shade(color, 'text'), 60),
            },
          },
        },
      })),
      {
        props: { variant: 'contained', color: 'primary' },
        style: {
          '&::after': {
            content: '""',
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(105deg, transparent 35%, rgba(255, 255, 255, .24) 50%, transparent 65%)',
            transform: 'translateX(-120%)',
            transition: `transform .7s ${EASE}`,
            pointerEvents: 'none',
          },
          '@media (hover: hover)': {
            '&:hover::after': { transform: 'translateX(120%)' },
          },
        },
      },
      {
        props: {},
        style: {
          '@media (prefers-reduced-motion: reduce)': {
            transition: 'none',
            '&:active': { transform: 'none' },
            '&::after': { display: 'none' },
          },
        },
      },
    ],
  },
};
