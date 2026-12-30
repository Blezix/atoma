import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { Button } from '../Button';
import { Input } from '../Input';
import { CollapsibleCard } from './CollapsibleCard';

function renderWithTheme(ui: React.ReactElement) {
  return render(<AtomaProvider>{ui}</AtomaProvider>);
}

describe('CollapsibleCard', () => {
  it('renders expanded by default', () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Title', expanded: true })).toBeInTheDocument();
  });

  it('starts collapsed with defaultExpanded={false}', () => {
    renderWithTheme(
      <CollapsibleCard title="Title" defaultExpanded={false}>
        Body text
      </CollapsibleCard>,
    );
    expect(screen.queryByText('Body text')).toBeNull();
    expect(screen.getByRole('button', { name: 'Title', expanded: false })).toBeInTheDocument();
  });

  it('collapses on chevron click', () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    fireEvent.click(screen.getByRole('button', { name: 'Title', expanded: true }));
    expect(screen.getByText('Body text')).not.toBeVisible();
  });

  it('animates the content only after a toggle', () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    expect(document.querySelector('[data-animate]')).toBeNull();
    fireEvent.click(screen.getByText('Title'));
    fireEvent.click(screen.getByText('Title'));
    expect(screen.getByText('Body text').closest('[data-animate="true"]')).not.toBeNull();
  });

  it('names the toggle without a title', () => {
    renderWithTheme(<CollapsibleCard>Body text</CollapsibleCard>);
    expect(screen.getByRole('button', { name: 'Collapse' })).toBeInTheDocument();
  });

  it('toggles on header click', () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    fireEvent.click(screen.getByText('Title'));
    expect(screen.getByText('Body text')).not.toBeVisible();
  });

  it('keeps typed text while collapsed', () => {
    renderWithTheme(
      <CollapsibleCard title="Title">
        <Input label="City" />
      </CollapsibleCard>,
    );
    fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Gdynia' } });
    fireEvent.click(screen.getByText('Title'));
    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(screen.getByText('Title'));
    expect(screen.getByRole('textbox', { name: 'City' })).toHaveValue('Gdynia');
  });

  it('expands when a hidden field fails validation', () => {
    renderWithTheme(
      <CollapsibleCard title="Title">
        <Input label="City" required />
        <Input label="Street" required />
      </CollapsibleCard>,
    );
    fireEvent.click(screen.getByText('Title'));
    fireEvent.invalid(screen.getByLabelText(/City/));
    fireEvent.invalid(screen.getByLabelText(/Street/));
    expect(screen.getByRole('textbox', { name: 'City' })).toBeVisible();
  });

  it('supports controlled expanded state', () => {
    const onExpandedChange = vi.fn();
    renderWithTheme(
      <CollapsibleCard title="Title" expanded={false} onExpandedChange={onExpandedChange}>
        Body text
      </CollapsibleCard>,
    );
    expect(screen.queryByText('Body text')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Title', expanded: false }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    // Still collapsed — parent owns the state.
    expect(screen.queryByText('Body text')).toBeNull();
  });

  it('shows skeletons and blocks toggling while loading', () => {
    const onExpandedChange = vi.fn();
    const { container } = renderWithTheme(
      <CollapsibleCard loading title="Title" onExpandedChange={onExpandedChange} data-testid="card">
        Body text
      </CollapsibleCard>,
    );
    expect(screen.queryByText('Title')).toBeNull();
    expect(screen.queryByText('Body text')).toBeNull();
    expect(container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(0);
    expect(screen.getByTestId('card')).toHaveAttribute('aria-busy', 'true');
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it('propagates loading to Atoma children in actions', () => {
    renderWithTheme(
      <CollapsibleCard loading title="Title" actions={<Button>Go</Button>}>
        Body text
      </CollapsibleCard>,
    );
    // Chevron is skeletonized while loading, so the only button is the action one.
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });
});
