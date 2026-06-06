import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import Stack from '@mui/material/Stack';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  args: {
    children: 'Click me',
    variant: 'contained',
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['contained', 'outlined', 'text'] },
    color: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'error', 'info', 'warning'],
    },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
  },
};

export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <Stack direction="row" spacing={2}>
      <Button {...args} variant="contained">
        Contained
      </Button>
      <Button {...args} variant="outlined">
        Outlined
      </Button>
      <Button {...args} variant="text">
        Text
      </Button>
    </Stack>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Stack direction="row" spacing={2} alignItems="center">
      <Button {...args} size="small">
        Small
      </Button>
      <Button {...args} size="medium">
        Medium
      </Button>
      <Button {...args} size="large">
        Large
      </Button>
    </Stack>
  ),
};

export const Loading: Story = {
  args: { loading: true },
};

export const Success: Story = {
  args: { success: true, children: 'Save' },
};

export const Error: Story = {
  args: { error: true, children: 'Save' },
};

export const Confirmable: Story = {
  args: { confirmable: true, color: 'error', children: 'Delete' },
};

export const AsyncFlow: Story = {
  render: (args) => {
    const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const run = (outcome: 'success' | 'error') => {
      setState('loading');
      setTimeout(() => setState(outcome), 1200);
    };

    return (
      <Stack direction="row" spacing={2}>
        <Button
          {...args}
          loading={state === 'loading'}
          success={state === 'success'}
          onSuccessAutoReset={() => setState('idle')}
          onClick={() => run('success')}
        >
          Save (resolves)
        </Button>
        <Button
          {...args}
          color="error"
          loading={state === 'loading'}
          error={state === 'error'}
          onErrorAutoReset={() => setState('idle')}
          onClick={() => run('error')}
        >
          Save (fails)
        </Button>
      </Stack>
    );
  },
};
