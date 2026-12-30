import { useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import Avatar from '@mui/material/Avatar';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { EllipsisVertical } from 'lucide-react';
import {
  AnimateHeight,
  AtomaProvider,
  Button,
  Card,
  CollapsibleCard,
  FadeIn,
  ScaleIn,
  SlideIn,
  useColorMode,
  type AtomaColors,
} from './src';

const image = 'https://picsum.photos/seed/atoma/600/300';
const cardSx = { width: 340 };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack component="section" spacing={2}>
      <Typography variant="h5" component="h2">
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

function Row({ children }: { children: ReactNode }) {
  return (
    <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
      {children}
    </Stack>
  );
}

const palettes: Record<string, AtomaColors | undefined> = {
  default: undefined,
  serce: {
    background: { light: '#F6F8FB', dark: '#0A0A0A' },
    primary: '#254A94',
    secondary: '#516385',
    accent: '#7C3AED',
  },
  ocean: {
    background: { light: '#EEF6F6', dark: '#061416' },
    primary: '#0F766E',
    secondary: '#334155',
    accent: '#F59E0B',
  },
  yellow: { primary: '#FACC15' },
};

type PaletteProps = {
  palette: string;
  onPaletteChange: (palette: string) => void;
};

const modes = ['light', 'dark', 'system'] as const;

function ThemeDemo({ palette, onPaletteChange }: PaletteProps) {
  const { mode, setMode } = useColorMode();

  return (
    <Section title="Theme">
      <Row>
        {modes.map((name) => (
          <Button
            key={name}
            variant={mode === name ? 'contained' : 'outlined'}
            aria-pressed={mode === name}
            onClick={() => setMode(name)}
          >
            {name}
          </Button>
        ))}
      </Row>
      <Row>
        {Object.keys(palettes).map((name) => (
          <Button
            key={name}
            variant={palette === name ? 'contained' : 'outlined'}
            aria-pressed={palette === name}
            onClick={() => onPaletteChange(name)}
          >
            {name}
          </Button>
        ))}
      </Row>
      <Row>
        <Button variant="contained" color="error">
          Error
        </Button>
        <Button variant="contained" color="success">
          Success
        </Button>
        <Button variant="contained" color="warning">
          Warning
        </Button>
      </Row>
      <Row>
        {['primary', 'secondary', 'accent'].flatMap((name) => [
          <Typography
            key={name}
            sx={{ px: 2, py: 1, bgcolor: `${name}.main`, color: `${name}.contrastText` }}
          >
            {name}
          </Typography>,
          <Typography
            key={`${name}-soft`}
            sx={{ px: 2, py: 1, bgcolor: `${name}.soft`, color: `${name}.softText` }}
          >
            {name} soft
          </Typography>,
        ])}
      </Row>
      <Typography>
        Body text with a <Link href="#link">link</Link>.{' '}
        <Typography component="span" color="textSecondary">
          Secondary text: zażółć gęślą jaźń.
        </Typography>
      </Typography>
    </Section>
  );
}

function AsyncButton({ outcome }: { outcome: 'success' | 'error' }) {
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  return (
    <Button
      variant="contained"
      color={outcome === 'error' ? 'error' : 'primary'}
      loading={state === 'loading'}
      success={state === 'success'}
      error={state === 'error'}
      onSuccessAutoReset={() => setState('idle')}
      onErrorAutoReset={() => setState('idle')}
      onClick={() => {
        setState('loading');
        setTimeout(() => setState(outcome), 1200);
      }}
    >
      {outcome === 'error' ? 'Save (fails)' : 'Save (resolves)'}
    </Button>
  );
}

function ButtonDemo() {
  return (
    <Section title="Button">
      <Row>
        <Button variant="contained">Contained</Button>
        <Button variant="outlined">Outlined</Button>
        <Button variant="text">Text</Button>
        <Button variant="contained" disabled>
          Disabled
        </Button>
      </Row>
      <Row>
        <Button variant="contained" size="small">
          Small
        </Button>
        <Button variant="contained" size="medium">
          Medium
        </Button>
        <Button variant="contained" size="large">
          Large
        </Button>
      </Row>
      <Row>
        <Button variant="contained" loading>
          Loading
        </Button>
        <Button variant="contained" success>
          Success
        </Button>
        <Button variant="contained" error>
          Error
        </Button>
        <Button variant="contained" color="error" confirmable>
          Delete (confirmable)
        </Button>
        <AsyncButton outcome="success" />
        <AsyncButton outcome="error" />
      </Row>
    </Section>
  );
}

function CardDemo({ loading }: { loading: boolean }) {
  return (
    <Section title="Card">
      <Row>
        <Card loading={loading} title="Card title" subheader="Card subheader" sx={cardSx}>
          Card body content.
        </Card>
        <Card
          loading={loading}
          title="With media"
          subheader="Avatar, action and image"
          avatar={<Avatar>A</Avatar>}
          headerAction={
            <IconButton aria-label="Settings">
              <EllipsisVertical />
            </IconButton>
          }
          image={image}
          imageAlt="Placeholder"
          actions={<Button size="small">Share</Button>}
          sx={cardSx}
        >
          Card body content.
        </Card>
        <Card loading={loading} title="Loading from context" contentSkeleton={null} sx={cardSx}>
          <Typography gutterBottom>Children stay mounted, buttons load on their own.</Typography>
          <Button size="small">Save</Button>
        </Card>
      </Row>
    </Section>
  );
}

function CollapsibleCardDemo({ loading }: { loading: boolean }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Section title="CollapsibleCard">
      <Row>
        <CollapsibleCard
          loading={loading}
          title="Expanded"
          subheader="Click the header or chevron"
          avatar={<Avatar>A</Avatar>}
          actions={<Button size="small">Save</Button>}
          sx={cardSx}
        >
          Collapsible content.
        </CollapsibleCard>
        <CollapsibleCard loading={loading} title="Collapsed" defaultExpanded={false} sx={cardSx}>
          Collapsible content.
        </CollapsibleCard>
        <Stack spacing={1}>
          <CollapsibleCard
            loading={loading}
            title="Controlled"
            expanded={expanded}
            onExpandedChange={setExpanded}
            sx={cardSx}
          >
            Collapsible content.
          </CollapsibleCard>
          <Button size="small" onClick={() => setExpanded((v) => !v)}>
            Toggle from outside
          </Button>
        </Stack>
      </Row>
    </Section>
  );
}

function PrimitivesDemo() {
  const [run, setRun] = useState(0);
  const [open, setOpen] = useState(true);

  return (
    <Section title="Primitives">
      <Row>
        <Button variant="outlined" onClick={() => setRun((v) => v + 1)}>
          Replay
        </Button>
        <Button variant="outlined" onClick={() => setOpen((v) => !v)}>
          Toggle AnimateHeight
        </Button>
      </Row>
      {/* New key remounts the primitives, which replays the mount animation. */}
      <Row key={run}>
        <FadeIn>FadeIn</FadeIn>
        <SlideIn>SlideIn</SlideIn>
        <ScaleIn>ScaleIn</ScaleIn>
      </Row>
      <AnimateHeight open={open}>AnimateHeight</AnimateHeight>
    </Section>
  );
}

function Demo(props: PaletteProps) {
  const [loading, setLoading] = useState(false);

  return (
    <Container sx={{ py: 4 }}>
      <Stack spacing={6}>
        <Row>
          <Typography variant="h4" component="h1">
            atoma
          </Typography>
          <Button variant="outlined" onClick={() => setLoading((v) => !v)}>
            {loading ? 'Finish loading' : 'Start loading'}
          </Button>
        </Row>
        <ThemeDemo {...props} />
        <ButtonDemo />
        <CardDemo loading={loading} />
        <CollapsibleCardDemo loading={loading} />
        <PrimitivesDemo />
      </Stack>
    </Container>
  );
}

function App() {
  const [palette, setPalette] = useState('default');

  return (
    <AtomaProvider colors={palettes[palette]}>
      <Demo palette={palette} onPaletteChange={setPalette} />
    </AtomaProvider>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
