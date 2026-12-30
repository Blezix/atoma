import MuiButton from '@mui/material/Button';
import { keyframes, styled } from '@mui/material/styles';

const shake = keyframes`
  10%, 90% { transform: translateX(-2px); }
  20%, 80% { transform: translateX(4px); }
  30%, 50%, 70% { transform: translateX(-6px); }
  40%, 60% { transform: translateX(6px); }
`;

const pop = keyframes`
  from { opacity: 0; transform: scale(.8); }
`;

const draw = keyframes`
  from { stroke-dashoffset: 24; }
`;

const noMotion = '@media (prefers-reduced-motion: reduce)';

export const Root = styled(MuiButton)({
  '& .MuiButton-startIcon, & .MuiButton-endIcon': { transition: 'opacity .15s' },
  '&[data-status] .MuiButton-startIcon, &[data-status] .MuiButton-endIcon': { opacity: 0 },
  '&[data-status="error"]': { animation: `${shake} .4s both` },
  [noMotion]: {
    '&[data-status="error"]': { animation: 'none' },
  },
}) as typeof MuiButton;

// Labels share one grid cell, so the button keeps its width in every state.
export const Labels = styled('span')({
  display: 'inline-grid',
  placeItems: 'center',
});

export const Label = styled('span')({
  gridArea: '1 / 1',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  opacity: 0,
  transform: 'translateY(4px)',
  transition: 'opacity .15s, transform .15s',
  '&[data-visible="true"]': { opacity: 1, transform: 'none' },
  [noMotion]: { transition: 'none' },
});

export const Status = styled('span')({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  animation: `${pop} .16s both`,
  '& .lucide-check path': { strokeDasharray: 24, animation: `${draw} .3s .05s both` },
  [noMotion]: {
    animation: 'none',
    '& .lucide-check path': { animation: 'none' },
  },
});
