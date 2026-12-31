import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { AppLayout } from './AppLayout';
import type { AppLayoutSidebar } from './AppLayout.types';

const wrap = (sidebar: Partial<AppLayoutSidebar> = {}) => (
  <AtomaProvider>
    <AppLayout
      sidebar={{
        path: '/',
        groups: [{ items: [{ label: 'Clients', icon: <i />, href: '#clients' }] }],
        ...sidebar,
      }}
      topbar={{ start: 'Search', end: <button>Account</button> }}
    >
      Page
    </AppLayout>
  </AtomaProvider>
);

describe('AppLayout', () => {
  it('puts the menu, the bar and the page in their landmarks', () => {
    render(wrap());
    expect(screen.getByRole('navigation', { name: 'Main menu' })).toHaveTextContent('Clients');
    expect(screen.getByRole('banner')).toHaveTextContent('Search');
    expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Account' })).toBeVisible();
    expect(screen.getByRole('main')).toHaveTextContent('Page');
  });

  it('remembers collapsing by itself and reports it', () => {
    const onCollapsedChange = vi.fn();
    render(wrap({ onCollapsedChange }));
    fireEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(screen.getByRole('button', { name: 'Expand menu' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
  });

  it('starts collapsed with defaultCollapsed', () => {
    render(wrap({ defaultCollapsed: true }));
    expect(screen.getByRole('button', { name: 'Expand menu' })).toBeInTheDocument();
  });

  it('opens the phone menu and closes it after choosing a page', async () => {
    render(wrap());
    // jsdom does not apply media queries, so the button is hidden like on a wide screen.
    fireEvent.click(screen.getByRole('button', { name: 'Open menu', hidden: true }));
    const drawer = screen.getByRole('dialog', { name: 'Main menu' });
    fireEvent.click(within(drawer).getByRole('link', { name: 'Clients' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});
