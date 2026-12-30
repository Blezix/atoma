import type { ThemeOptions } from '@mui/material/styles';

const paletteColors = ['primary', 'secondary', 'success', 'warning', 'error', 'info'] as const;
const shade = (color: string, name: string) => `var(--atoma-palette-${color}-${name})`;
const fade = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

const EASE = 'cubic-bezier(.2, .8, .2, 1)';
const restingShadow = '0 1px 2px var(--button-shadow), inset 0 1px 0 rgba(255, 255, 255, .14)';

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
