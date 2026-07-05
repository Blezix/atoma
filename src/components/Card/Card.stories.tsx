import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Button } from '../Button';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  args: {
    title: 'Card title',
    subheader: 'Card subheader',
    children: 'Card body content goes here. It crossfades with a skeleton while loading.',
    sx: { maxWidth: 360 },
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['elevation', 'outlined'] },
    elevation: { control: { type: 'number', min: 0, max: 24 } },
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {};

export const WithMedia: Story = {
  args: {
    image: 'https://picsum.photos/seed/atoma/600/300',
    imageAlt: 'Placeholder',
    avatar: <Avatar>A</Avatar>,
    headerAction: (
      <IconButton aria-label="settings">
        <MoreVertIcon />
      </IconButton>
    ),
    actions: <Button size="small">Share</Button>,
  },
};

export const Loading: Story = {
  args: {
    loading: true,
    image: 'https://picsum.photos/seed/atoma/600/300',
    avatar: <Avatar>A</Avatar>,
    actions: <Button size="small">Share</Button>,
  },
};

export const LoadingToggle: Story = {
  render: (args) => {
    const [loading, setLoading] = useState(true);

    return (
      <Stack spacing={2} sx={{ maxWidth: 360 }}>
        <Button variant="outlined" onClick={() => setLoading((v) => !v)}>
          {loading ? 'Finish loading' : 'Start loading'}
        </Button>
        <Card
          {...args}
          loading={loading}
          image="https://picsum.photos/seed/atoma/600/300"
          avatar={<Avatar>A</Avatar>}
          actions={<Button size="small">Share</Button>}
        />
      </Stack>
    );
  },
};

export const SystemicLoading: Story = {
  name: 'Systemic loading (context propagation)',
  render: (args) => {
    const [loading, setLoading] = useState(true);

    return (
      <Stack spacing={2} sx={{ maxWidth: 360 }}>
        <Button variant="outlined" onClick={() => setLoading((v) => !v)}>
          {loading ? 'Finish loading' : 'Start loading'}
        </Button>
        <Card {...args} loading={loading} contentSkeleton={null}>
          <Stack spacing={2}>
            <Typography>
              contentSkeleton={'{null}'} keeps children mounted — Atoma children below pick up the
              loading state from context.
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button size="small">Save</Button>
              <Button size="small" variant="outlined">
                Cancel
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    );
  },
};
