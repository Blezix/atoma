import type { ComponentPropsWithRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { Sidebar } from './Sidebar';
import type { SidebarProps } from './Sidebar.types';

function RouterLink(props: ComponentPropsWithRef<'a'>) {
  return <a data-router-link {...props} onClick={(event) => {
    event.preventDefault();
    props.onClick?.(event);
  }} />;
}

const groups: SidebarProps['groups'] = [
  { items: [{ label: 'Dashboard', icon: <i />, href: '/' }] },
  {
    label: 'CRM',
    items: [
      { label: 'Clients', icon: <i />, href: '/client', badge: 12 },
      { label: 'Client groups', icon: <i />, href: '/client/groups' },
      {
        label: 'Dictionaries',
        icon: <i />,
        items: [{ label: 'Statuses', href: '/statuses', match: '/dictionary' }, false],
      },
    ],
  },
];

const wrap = (props: Partial<SidebarProps> = {}) => (
  <AtomaProvider linkComponent={RouterLink}>
    <Sidebar groups={groups} path="/" {...props} />
  </AtomaProvider>
);
const current = () => document.querySelector('[aria-current]');

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Sidebar', () => {
  it('renders links with linkComponent in named groups', () => {
    render(wrap());
    const list = screen.getByRole('list', { name: 'CRM' });
    const link = within(list).getByRole('link', { name: 'Clients 12' });
    expect(link).toHaveAttribute('href', '/client');
    expect(link).toHaveAttribute('data-router-link');
  });

  it('highlights the closest link and nothing else', () => {
    const { rerender } = render(wrap({ path: '/' }));
    expect(current()).toHaveTextContent('Dashboard');
    expect(current()).toHaveAttribute('aria-current', 'page');

    const cases = [
      ['/client', 'Clients', 'page'],
      ['/client/?page=2', 'Clients', 'page'],
      ['/client/12', 'Clients', 'true'],
      ['/client/groups/3', 'Client groups', 'true'],
      ['/dictionary/4', 'Statuses', 'true'],
    ] as const;
    for (const [path, name, value] of cases) {
      rerender(wrap({ path }));
      expect(document.querySelectorAll('[aria-current]')).toHaveLength(1);
      expect(current()).toHaveTextContent(name);
      expect(current()).toHaveAttribute('aria-current', value);
    }
    for (const path of ['/clients', '/unknown']) {
      rerender(wrap({ path }));
      expect(current()).toBeNull();
    }
  });

  it('skips falsy items, and groups and submenus without items', () => {
    render(
      wrap({
        groups: [
          false,
          { label: 'Admin', items: [false, null, undefined] },
          { label: 'More', items: [{ label: 'Empty', icon: <i />, items: [false] }] },
          { label: 'Left', items: [false, { label: 'Users', icon: <i />, href: '/users' }] },
        ],
      }),
    );
    expect(screen.queryByText('Admin')).toBeNull();
    expect(screen.queryByText('More')).toBeNull();
    expect(screen.queryByText('Empty')).toBeNull();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  it('opens the submenu around the current page and toggles it', () => {
    const { rerender } = render(wrap());
    const parent = screen.getByRole('button', { name: 'Dictionaries' });
    expect(parent).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Statuses' })).toBeNull();
    fireEvent.click(parent);
    expect(screen.getByRole('link', { name: 'Statuses' })).toBeInTheDocument();
    fireEvent.click(parent);
    expect(parent).toHaveAttribute('aria-expanded', 'false');

    rerender(<div />);
    rerender(wrap({ path: '/statuses' }));
    expect(screen.getByRole('button', { name: 'Dictionaries' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('collapses with its button and tells header and footer', () => {
    const onCollapsedChange = vi.fn();
    const header = (collapsed: boolean) => (collapsed ? 'A' : 'Atoma');
    const { rerender } = render(wrap({ header, onCollapsedChange }));
    expect(screen.getByText('Atoma')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);

    rerender(wrap({ header, onCollapsedChange, collapsed: true }));
    expect(screen.getByText('A')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand menu' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
  });

  it('collapsed, keeps names and opens the submenu next to the icon', async () => {
    render(wrap({ collapsed: true, path: '/statuses' }));
    expect(screen.getByRole('link', { name: 'Clients 12' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Statuses' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Dictionaries' }));
    const link = screen.getByRole('link', { name: 'Statuses' });
    expect(link).toHaveAttribute('aria-current', 'page');
    fireEvent.click(link);
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Statuses' })).toBeNull());
  });

  it('on a phone opens as a full menu and closes after choosing a page', () => {
    const onClose = vi.fn();
    const header = (collapsed: boolean) => (collapsed ? 'A' : 'Atoma');
    render(wrap({ open: true, onClose, collapsed: true, header }));
    const drawer = screen.getByRole('dialog', { name: 'Main menu' });
    expect(drawer).toHaveTextContent('Atoma');
    fireEvent.click(within(drawer).getByRole('link', { name: 'Clients 12' }));
    fireEvent.click(within(drawer).getByRole('button', { name: 'Close menu' }));
    fireEvent.keyDown(drawer, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('closes the phone menu when the screen gets wide', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('min-width'),
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }));
    const onClose = vi.fn();
    render(wrap({ open: true, onClose }));
    expect(onClose).toHaveBeenCalled();
  });

  it('shows a skeleton instead of items while loading', () => {
    render(wrap({ loading: true }));
    expect(screen.getByRole('navigation', { name: 'Main menu' })).toHaveAttribute('aria-busy');
    expect(screen.queryByRole('link')).toBeNull();
  });
});
