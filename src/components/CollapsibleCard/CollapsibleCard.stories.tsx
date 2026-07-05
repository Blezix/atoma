import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import { Button } from '../Button';
import { CollapsibleCard } from './CollapsibleCard';

const meta: Meta<typeof CollapsibleCard> = {
  title: 'Components/CollapsibleCard',
  component: CollapsibleCard,
  args: {
    title: 'Collapsible card',
    subheader: 'Click the header or chevron',
    children:
      'The content section animates between 0 and auto height via the AnimateHeight primitive.',
    sx: { maxWidth: 360 },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['elevation', 'outlined'] },
  },
};

export default meta;

type Story = StoryObj<typeof CollapsibleCard>;

export const Default: Story = {};

export const InitiallyCollapsed: Story = {
  args: { defaultExpanded: false },
};

export const WithActions: Story = {
  args: {
    avatar: <Avatar>A</Avatar>,
    actions: (
      <>
        <Button size="small">Save</Button>
        <Button size="small" variant="outlined">
          Cancel
        </Button>
      </>
    ),
  },
};

export const Loading: Story = {
  args: { loading: true, avatar: <Avatar>A</Avatar> },
};

export const Controlled: Story = {
  render: (args) => {
    const [expanded, setExpanded] = useState(false);

    return (
      <Stack spacing={2} sx={{ maxWidth: 360 }}>
        <Button variant="outlined" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Collapse from outside' : 'Expand from outside'}
        </Button>
        <CollapsibleCard {...args} expanded={expanded} onExpandedChange={setExpanded} />
      </Stack>
    );
  },
};
