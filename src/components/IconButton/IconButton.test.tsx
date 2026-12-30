import type { ComponentPropsWithRef, ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { LoadingProvider } from '../../context/LoadingContext';
import { IconButton } from './IconButton';

function RouterLink(props: ComponentPropsWithRef<'a'>) {
  return <a data-router-link {...props} />;
}

function renderWithTheme(ui: ReactElement) {
  return render(<AtomaProvider linkComponent={RouterLink}>{ui}</AtomaProvider>);
}

describe('IconButton', () => {
  it('uses the label as its only accessible name', () => {
    renderWithTheme(<IconButton icon={<svg />} label="Edit" />);
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getAllByLabelText('Edit')).toHaveLength(1);
  });

  it('shows the label as a tooltip, also when disabled', async () => {
    renderWithTheme(<IconButton icon={<svg />} label="Delete" disabled />);
    fireEvent.mouseOver(screen.getByRole('button').parentElement!);
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Delete');
  });

  it('calls onClick', () => {
    const onClick = vi.fn();
    renderWithTheme(<IconButton icon={<svg />} label="Edit" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is disabled and busy while loading, also from context', () => {
    renderWithTheme(
      <LoadingProvider loading>
        <IconButton icon={<svg />} label="Save" />
      </LoadingProvider>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('is neutral by default and primary when contained', () => {
    renderWithTheme(
      <>
        <IconButton icon={<svg />} label="Edit" />
        <IconButton icon={<svg />} label="Add" variant="contained" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Edit' })).toHaveAttribute('data-neutral');
    expect(screen.getByRole('button', { name: 'Add' })).toHaveClass('MuiButton-colorPrimary');
  });

  it('renders a router link for href', () => {
    renderWithTheme(<IconButton icon={<svg />} label="Open" href="/orders/1" />);
    const link = screen.getByRole('link', { name: 'Open' });
    expect(link).toHaveAttribute('href', '/orders/1');
    expect(link).toHaveAttribute('data-router-link');
  });
});
