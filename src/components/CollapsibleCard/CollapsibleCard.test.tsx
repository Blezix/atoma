import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { Button } from '../Button';
import { CollapsibleCard } from './CollapsibleCard';

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <MotionConfig reducedMotion="always">{ui}</MotionConfig>
    </ThemeProvider>,
  );
}

describe('CollapsibleCard', () => {
  it('renders expanded by default', () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Collapse' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('starts collapsed with defaultExpanded={false}', () => {
    renderWithTheme(
      <CollapsibleCard title="Title" defaultExpanded={false}>
        Body text
      </CollapsibleCard>,
    );
    expect(screen.queryByText('Body text')).toBeNull();
    expect(screen.getByRole('button', { name: 'Expand' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('collapses on chevron click', async () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    fireEvent.click(screen.getByRole('button', { name: 'Collapse' }));
    await waitFor(() => expect(screen.queryByText('Body text')).toBeNull());
  });

  it('toggles on header click', async () => {
    renderWithTheme(<CollapsibleCard title="Title">Body text</CollapsibleCard>);
    fireEvent.click(screen.getByText('Title'));
    await waitFor(() => expect(screen.queryByText('Body text')).toBeNull());
  });

  it('supports controlled expanded state', () => {
    const onExpandedChange = vi.fn();
    renderWithTheme(
      <CollapsibleCard title="Title" expanded={false} onExpandedChange={onExpandedChange}>
        Body text
      </CollapsibleCard>,
    );
    expect(screen.queryByText('Body text')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Expand' }));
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
