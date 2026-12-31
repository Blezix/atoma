'use client';

import { forwardRef } from 'react';
import { styled, useColorScheme } from '@mui/material/styles';
import { Moon, Sun } from 'lucide-react';
import { IconButton } from '../IconButton';
import type { ColorModeButtonProps } from './ColorModeButton.types';

// CSS picks the icon, because the server does not know the mode and would show the wrong one.
const Icons = styled('span')(({ theme }) => ({
  display: 'inline-flex',
  '& .lucide-sun': { display: 'none' },
  ...theme.applyStyles('dark', {
    '& .lucide-moon': { display: 'none' },
    '& .lucide-sun': { display: 'block' },
  }),
}));

export const ColorModeButton = forwardRef<HTMLButtonElement, ColorModeButtonProps>(
  function ColorModeButton({ label = 'Change color mode', onClick, ...rest }, ref) {
    const { colorScheme, setMode } = useColorScheme();

    return (
      <IconButton
        {...rest}
        ref={ref}
        label={label}
        icon={
          <Icons>
            <Moon />
            <Sun />
          </Icons>
        }
        onClick={(event) => {
          onClick?.(event);
          setMode(colorScheme === 'dark' ? 'light' : 'dark');
        }}
      />
    );
  },
);
