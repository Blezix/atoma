import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {
  BookOpen,
  Copy,
  Download,
  EllipsisVertical,
  FileText,
  House,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  AnimateHeight,
  AppLayout,
  AtomaProvider,
  Button,
  Card,
  CollapsibleCard,
  ColorModeButton,
  ConfirmModal,
  DataTable,
  FadeIn,
  IconButton,
  Input,
  Modal,
  ScaleIn,
  Select,
  SlideIn,
  Status,
  notify,
  useColorMode,
  type AtomaColors,
  type DataTableColumn,
  type DataTableColumnConfig,
  type DataTableSort,
  type SidebarGroup,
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
      {(['contained', 'outlined', 'text'] as const).map((variant) => (
        <Row key={variant}>
          {(['primary', 'secondary', 'success', 'warning', 'error'] as const).map((color) => (
            <Button key={color} variant={variant} color={color}>
              {color}
            </Button>
          ))}
          <Button variant={variant} disabled>
            disabled
          </Button>
          <Button variant={variant} startIcon={<Download size={16} />}>
            with icon
          </Button>
        </Row>
      ))}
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

function IconButtonDemo() {
  return (
    <Section title="IconButton">
      {(['text', 'outlined', 'contained'] as const).map((variant) => (
        <Row key={variant}>
          <IconButton variant={variant} icon={<Pencil />} label="Edit" />
          <IconButton variant={variant} icon={<Copy />} label="Duplicate" color="primary" />
          <IconButton variant={variant} icon={<Trash2 />} label="Delete" color="error" />
          <IconButton variant={variant} icon={<Copy />} label="Disabled" disabled />
          <IconButton variant={variant} icon={<Copy />} label="Loading" loading />
        </Row>
      ))}
      <Row>
        <IconButton variant="contained" size="small" icon={<Plus />} label="Small" />
        <IconButton variant="contained" size="medium" icon={<Plus />} label="Medium" />
        <IconButton variant="contained" size="large" icon={<Plus />} label="Large" />
        <IconButton variant="contained" color="default" icon={<Plus />} label="Neutral" />
      </Row>
    </Section>
  );
}

function InputDemo() {
  const [query, setQuery] = useState('');
  const [email, setEmail] = useState('jan@');
  const [loading, setLoading] = useState(false);

  return (
    <Section title="Input">
      <Box
        sx={{ display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
      >
        <Input label="Company" hint="As in the register" required loading={loading} />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={/.@./.test(email) ? undefined : 'Enter a full address'}
          loading={loading}
        />
        <Input label="Password" type="password" defaultValue="secret" loading={loading} />
        <Input
          label="Search"
          placeholder="Name or number"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          start={<Search />}
          end={query && <IconButton icon={<X />} label="Clear" onClick={() => setQuery('')} />}
          loading={loading}
        />
        <Input label="Amount" inputMode="decimal" defaultValue="1200" end="zł" loading={loading} />
        <Input label="Disabled" defaultValue="Cannot be changed" disabled loading={loading} />
        <Input label="Note" multiline rows={2} placeholder="Grows with text" loading={loading} />
      </Box>
      <Row>
        <Input aria-label="Small" size="small" placeholder="Small" />
        <Input aria-label="Medium" placeholder="Medium" />
        <Input aria-label="Large" size="large" placeholder="Large" />
        <Button variant="outlined" onClick={() => setLoading((value) => !value)}>
          Toggle field loading
        </Button>
      </Row>
    </Section>
  );
}

const currencies = [
  { value: 'PLN', label: 'Złoty' },
  { value: 'EUR', label: 'Euro' },
  { value: 'USD', label: 'Dollar', disabled: true },
];

const users = [
  { id: 1, name: 'Anna Nowak', email: 'anna@example.com' },
  { id: 2, name: 'Jan Kowalski', email: 'jan@example.com' },
  { id: 3, name: 'Ewa Lis', email: 'ewa@example.com' },
  { id: 4, name: 'Piotr Zieliński', email: 'piotr@example.com' },
  { id: 5, name: 'Maria Wójcik', email: 'maria@example.com' },
  { id: 6, name: 'Tomasz Mazur', email: 'tomasz@example.com' },
  { id: 7, name: 'Zofia Krawczyk', email: 'zofia@example.com' },
  { id: 8, name: 'Adam Dudek', email: 'adam@example.com' },
  { id: 9, name: 'Julia Pawlak', email: 'julia@example.com' },
  { id: 10, name: 'Marek Sikora', email: 'marek@example.com' },
];

function SelectDemo() {
  const [currency, setCurrency] = useState('PLN');
  const [owner, setOwner] = useState<number | null>(2);
  const [team, setTeam] = useState<number[]>([1, 3]);
  const [loading, setLoading] = useState(false);

  return (
    <Section title="Select">
      <Box
        sx={{ display: 'grid', gap: 3, gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
      >
        <Select
          label="Currency"
          hint="Basic options"
          options={currencies}
          value={currency}
          onChange={setCurrency}
          loading={loading}
        />
        <Select
          label="Owner"
          hint="Own objects, searchable and clearable"
          options={users}
          getOptionValue={(user) => user.id}
          getOptionLabel={(user) => user.name}
          renderOption={(user) => (
            <>
              <Avatar sx={{ width: 24, height: 24, fontSize: 12 }}>{user.name[0]}</Avatar>
              <span>
                {user.name}
                <Typography variant="caption" color="textSecondary" component="div">
                  {user.email}
                </Typography>
              </span>
            </>
          )}
          searchable
          clearable
          placeholder="Choose a person"
          value={owner}
          onChange={setOwner}
          loading={loading}
        />
        <Select
          label="Team"
          multiple
          searchable
          clearable
          placeholder="Add people"
          options={users}
          getOptionValue={(user) => user.id}
          getOptionLabel={(user) => user.name}
          value={team}
          onChange={setTeam}
          loading={loading}
        />
        <Select
          label="Required"
          required
          error="Choose a currency"
          placeholder="Choose"
          options={currencies}
          value={null}
          loading={loading}
        />
        <Select label="Disabled" disabled options={currencies} value="EUR" loading={loading} />
        <Select label="Empty" options={[]} value={null} loading={loading} />
      </Box>
      <Row>
        {(['small', 'medium', 'large'] as const).map((size) => (
          <Select
            key={size}
            aria-label={size}
            size={size}
            options={currencies}
            value={currency}
            onChange={setCurrency}
          />
        ))}
        <Button variant="outlined" onClick={() => setLoading((value) => !value)}>
          Toggle select loading
        </Button>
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
          headerAction={<IconButton icon={<EllipsisVertical />} label="Settings" />}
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
          <Input label="Note" hint="Collapsing the card keeps the text" />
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

const databaseStatuses = [
  { name: 'Quote', color: '#7C3AED' },
  { name: 'Yellow', color: '#FACC15' },
  { name: 'Navy', color: '#1E3A8A' },
  { name: 'Mint', color: '#A7F3D0' },
  { name: 'White', color: '#FFFFFF' },
  { name: 'Black', color: '#000000' },
  { name: 'No color', color: null },
];

function StatusDemo({ loading }: { loading: boolean }) {
  return (
    <Section title="Status">
      {(['plain', 'soft'] as const).map((variant) => (
        <Stack key={variant} spacing={1.5}>
          <Row>
            {(['success', 'warning', 'error', 'info', 'primary', 'accent'] as const).map((color) => (
              <Status key={color} variant={variant} color={color} loading={loading}>
                {color}
              </Status>
            ))}
          </Row>
          <Row>
            {databaseStatuses.map(({ name, color }) => (
              <Status key={name} variant={variant} color={color} loading={loading}>
                {name}
              </Status>
            ))}
            <Status variant={variant} color="info" loading={loading} sx={{ width: 140 }}>
              Waiting for the client to reply
            </Status>
          </Row>
        </Stack>
      ))}
    </Section>
  );
}

type ModalName = 'form' | 'delete' | 'loading' | 'long';

function ModalDemo() {
  const [open, setOpen] = useState<ModalName>();
  const [busy, setBusy] = useState(false);
  const [currency, setCurrency] = useState('PLN');
  const close = () => setOpen(undefined);

  const save = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      close();
      notify.success('Done');
    }, 1500);
  };

  return (
    <Section title="Modal, ConfirmModal">
      <Row>
        <Button variant="outlined" onClick={() => setOpen('form')}>
          Form
        </Button>
        <Button variant="outlined" onClick={() => setOpen('loading')}>
          Loading
        </Button>
        <Button variant="outlined" onClick={() => setOpen('long')}>
          Long content
        </Button>
        <Button variant="outlined" color="error" onClick={() => setOpen('delete')}>
          Confirm
        </Button>
      </Row>
      <Modal
        open={open === 'form'}
        onClose={close}
        title="Edit client"
        onSubmit={save}
        busy={busy}
        actionsStart={
          <Button color="error" disabled={busy} onClick={() => setOpen('delete')}>
            Delete
          </Button>
        }
        actions={
          <>
            <Button disabled={busy} onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" loading={busy}>
              Save
            </Button>
          </>
        }
      >
        <Stack spacing={2}>
          <Input label="Company" required autoFocus />
          <Input label="Email" type="email" />
          <Select label="Currency" options={currencies} value={currency} onChange={setCurrency} />
        </Stack>
      </Modal>
      <Modal open={open === 'loading'} onClose={close} title="Client details" loading>
        Never shown here.
      </Modal>
      <Modal
        open={open === 'long'}
        onClose={close}
        title="Terms"
        actions={<Button onClick={close}>Got it</Button>}
      >
        {Array.from({ length: 30 }, (_, i) => (
          <Typography key={i} gutterBottom>
            Paragraph {i + 1}. The header and footer stay in place while the text scrolls.
          </Typography>
        ))}
      </Modal>
      <ConfirmModal
        open={open === 'delete'}
        onClose={close}
        onConfirm={save}
        title="Delete the client?"
        confirmLabel="Delete"
        color="error"
        busy={busy}
      >
        Their notes and files will be deleted too. This cannot be undone.
      </ConfirmModal>
    </Section>
  );
}

function NotifyDemo() {
  const [run, setRun] = useState(1);

  return (
    <Section title="notify">
      <Row>
        <Button variant="outlined" onClick={() => notify.success('Changes saved')}>
          Success
        </Button>
        <Button
          variant="outlined"
          onClick={() =>
            notify.error('Could not save', { description: 'No connection. Try again in a moment.' })
          }
        >
          Error
        </Button>
        <Button variant="outlined" onClick={() => notify.warning('3 contracts end this week')}>
          Warning
        </Button>
        <Button
          variant="outlined"
          onClick={() => notify.info('A new version is ready', { duration: null })}
        >
          Info, stays open
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            setRun(run + 1);
            notify.success(`Deleted client ${run}`, {
              action: { label: 'Undo', onClick: () => notify.info(`Restored client ${run}`) },
            });
          }}
        >
          With undo
        </Button>
        <Button onClick={() => notify.close()}>Close all</Button>
      </Row>
    </Section>
  );
}

// The demo has no router, so the addresses live in the hash.
const menu: SidebarGroup[] = [
  { items: [{ label: 'Dashboard', icon: <House />, href: '#/', match: '/' }] },
  {
    label: 'CRM',
    items: [
      { label: 'Clients', icon: <Users />, href: '#/clients', match: '/clients', badge: 12 },
      {
        label: 'Contracts and long documents',
        icon: <FileText />,
        href: '#/contracts',
        match: '/contracts',
      },
      {
        label: 'Dictionaries',
        icon: <BookOpen />,
        items: [
          { label: 'Statuses', href: '#/statuses', match: '/statuses' },
          { label: 'Departments', href: '#/departments', match: '/departments', badge: 3 },
        ],
      },
    ],
  },
  {
    label: 'Admin',
    items: [{ label: 'Settings', icon: <Settings />, href: '#/settings', match: '/settings' }],
  },
  { label: 'Empty, so not shown', items: [false] },
];

function UserMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const close = () => setAnchor(null);

  return (
    <>
      <IconButton
        icon={<User />}
        label="Account"
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        onClick={(event) => setAnchor(event.currentTarget)}
      />
      <Menu anchorEl={anchor} open={anchor !== null} onClose={close}>
        <MenuItem onClick={close}>
          <Settings /> Settings
        </MenuItem>
        <MenuItem onClick={close}>
          <LogOut /> Log out
        </MenuItem>
      </Menu>
    </>
  );
}

function AppLayoutDemo({ loading }: { loading: boolean }) {
  const [path, setPath] = useState('/clients/12');

  useEffect(() => {
    const update = () => {
      if (location.hash.startsWith('#/')) setPath(location.hash.slice(1));
    };
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return (
    <Section title="AppLayout, Sidebar, ColorModeButton">
      {/* In an app the page itself scrolls and the menu is as tall as the window. */}
      <Box sx={{ height: 580, overflow: 'auto', border: 1, borderColor: 'divider' }}>
        <AppLayout
          sx={{ minHeight: '100%' }}
          sidebar={{
            sx: { height: 578 },
            loading,
            path,
            groups: menu,
            header: (small) => <Typography noWrap>{small ? 'A' : 'Atoma CRM'}</Typography>,
            footer: (small) => (
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Avatar sx={{ width: 38, height: 38 }}>JK</Avatar>
                {!small && <Typography noWrap>Jan Kowalski</Typography>}
              </Stack>
            ),
          }}
          topbar={{
            start: (
              <Input
                aria-label="Search"
                size="small"
                placeholder="Search clients, contracts…"
                start={<Search />}
                sx={{ maxWidth: 280 }}
              />
            ),
            end: (
              <>
                <ColorModeButton />
                <UserMenu />
              </>
            ),
          }}
        >
          <Stack spacing={2}>
            <Typography>Current page: {path}</Typography>
            {Array.from({ length: 12 }, (_, i) => (
              <Card key={i} title={`Card ${i + 1}`}>
                The bar and the menu stay in place while the page scrolls.
              </Card>
            ))}
          </Stack>
        </AppLayout>
      </Box>
    </Section>
  );
}

const contractStatuses = [
  { name: 'Draft', color: 'info' },
  { name: 'Signed', color: 'success' },
  { name: 'Overdue', color: 'error' },
];

const contracts = Array.from({ length: 47 }, (_, i) => ({
  id: i + 1,
  client: i === 2 ? 'Cooperative of long names and even longer descriptions' : users[i % 10].name,
  city: ['Gdańsk', 'Kraków', 'Poznań'][i % 3],
  status: contractStatuses[(i * 7) % 3],
  value: 1200 + ((i * 7919) % 48000),
  owner: users[(i * 3) % 10],
  signed: `2026-${String((i % 12) + 1).padStart(2, '0')}-14`,
}));

type Contract = (typeof contracts)[number];

const contractColumns: DataTableColumn<Contract>[] = [
  { id: 'client', header: 'Client', cell: (c) => c.client, sortable: true, width: 260 },
  { id: 'city', header: 'City', cell: (c) => c.city, sortable: true, phone: false },
  {
    id: 'status',
    header: 'Status',
    cell: (c) => <Status color={c.status.color}>{c.status.name}</Status>,
  },
  {
    id: 'value',
    header: 'Value',
    cell: (c) => `${c.value.toLocaleString('en')} PLN`,
    sortable: true,
    align: 'right',
    hideable: false,
  },
  { id: 'number', header: 'Number', cell: (c) => `C/${c.id}/2026`, defaultHidden: true },
  { id: 'signed', header: 'Signed on', cell: (c) => c.signed, defaultHidden: true },
  { id: 'owner', header: 'Owner', cell: (c) => c.owner.name, defaultHidden: true },
  { id: 'email', header: 'Owner email', cell: (c) => c.owner.email, defaultHidden: true },
];

function DataTableDemo({ loading }: { loading: boolean }) {
  const [rows, setRows] = useState(contracts);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<DataTableSort | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [columnConfig, setColumnConfig] = useState<DataTableColumnConfig>();
  const [toDelete, setToDelete] = useState<Contract | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // A server would do this.
  const found = useMemo(() => {
    const result = rows.filter((c) => c.client.toLowerCase().includes(search.toLowerCase()));
    if (!sort) return result;
    const key = sort.id as 'client' | 'city' | 'value';
    const direction = sort.desc ? -1 : 1;
    return result.sort(
      (a, b) => direction * String(a[key]).localeCompare(String(b[key]), 'pl', { numeric: true }),
    );
  }, [rows, search, sort]);

  return (
    <Section title="DataTable">
      <DataTable
        label="Contracts"
        rows={loading ? [] : found.slice((page - 1) * pageSize, page * pageSize)}
        getRowId={(c) => c.id}
        columns={contractColumns}
        columnConfig={columnConfig}
        onColumnConfigChange={setColumnConfig}
        total={loading ? 0 : found.length}
        page={page}
        pageSize={pageSize}
        pageSizeOptions={[10, 25, 50]}
        onPageChange={(nextPage, nextPageSize) => {
          setPage(nextPage);
          setPageSize(nextPageSize);
        }}
        sort={sort}
        onSortChange={(next) => {
          setSort(next);
          setPage(1);
        }}
        selected={selected}
        onSelectedChange={setSelected}
        rowHref={(c) => `#/contracts/${c.id}`}
        rowActions={(c) => [
          { label: 'Copy number', icon: <Copy />, onClick: () => notify.success(`Copied ${c.id}`) },
          { label: 'Delete', icon: <Trash2 />, onClick: () => setToDelete(c) },
        ]}
        loading={loading || refreshing}
        empty="No contracts match the search"
        toolbar={
          <>
            <Input
              aria-label="Search contracts"
              size="small"
              placeholder="Search…"
              start={<Search />}
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              sx={{ maxWidth: 220 }}
            />
            <Button variant="outlined" size="small" onClick={() => setRefreshing((v) => !v)}>
              {refreshing ? 'Finish refreshing' : 'Refresh'}
            </Button>
            {selected.length > 0 && (
              <Typography variant="body2" sx={{ ml: 'auto' }}>
                {selected.length} selected
              </Typography>
            )}
          </>
        }
      />
      <DataTable
        label="Users"
        rows={users.slice(0, 3)}
        getRowId={(user) => user.id}
        columns={[
          { id: 'name', header: 'Name', cell: (user) => user.name },
          { id: 'email', header: 'Email', cell: (user) => user.email },
        ]}
        sx={{ maxWidth: 480 }}
      />
      <ConfirmModal
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        title="Delete contract?"
        confirmLabel="Delete"
        color="error"
        onConfirm={() => {
          setRows((all) => all.filter((c) => c !== toDelete));
          setSelected((ids) => ids.filter((id) => id !== toDelete?.id));
          setToDelete(null);
        }}
      >
        {toDelete?.client} · {toDelete?.value} PLN
      </ConfirmModal>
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
        <IconButtonDemo />
        <InputDemo />
        <SelectDemo />
        <CardDemo loading={loading} />
        <CollapsibleCardDemo loading={loading} />
        <StatusDemo loading={loading} />
        <ModalDemo />
        <NotifyDemo />
        <AppLayoutDemo loading={loading} />
        <DataTableDemo loading={loading} />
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
