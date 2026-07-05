import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { LoadingProvider } from '../../context/LoadingContext';
import { Button } from '../Button';
import { Card } from './Card';

function renderWithTheme(ui: React.ReactElement) {
  return render(
    <ThemeProvider>
      <MotionConfig reducedMotion="always">{ui}</MotionConfig>
    </ThemeProvider>,
  );
}

describe('Card', () => {
  it('renders title, subheader and children', () => {
    renderWithTheme(
      <Card title="Title" subheader="Subheader">
        Body text
      </Card>,
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Subheader')).toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeInTheDocument();
  });

  it('shows no skeletons when not loading', () => {
    const { container } = renderWithTheme(<Card title="Title">Body text</Card>);
    expect(container.querySelectorAll('.MuiSkeleton-root')).toHaveLength(0);
  });

  it('replaces content with skeletons and marks aria-busy while loading', () => {
    const { container } = renderWithTheme(
      <Card loading title="Title" data-testid="card">
        Body text
      </Card>,
    );
    expect(screen.queryByText('Title')).toBeNull();
    expect(screen.queryByText('Body text')).toBeNull();
    expect(container.querySelectorAll('.MuiSkeleton-root').length).toBeGreaterThan(0);
    expect(screen.getByTestId('card')).toHaveAttribute('aria-busy', 'true');
  });

  it('propagates loading to Atoma children in actions', () => {
    renderWithTheme(
      <Card loading title="Title" actions={<Button>Go</Button>}>
        Body text
      </Card>,
    );
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('inherits loading from an outer LoadingContext', () => {
    renderWithTheme(
      <LoadingProvider loading={true}>
        <Card title="Title">Body text</Card>
      </LoadingProvider>,
    );
    expect(screen.queryByText('Body text')).toBeNull();
  });

  it('keeps children mounted with contentSkeleton={null}', () => {
    renderWithTheme(
      <Card loading contentSkeleton={null}>
        <Button>Inner</Button>
      </Card>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('renders a custom contentSkeleton while loading', () => {
    renderWithTheme(
      <Card loading contentSkeleton={<span data-testid="custom-skeleton" />}>
        Body text
      </Card>,
    );
    expect(screen.getByTestId('custom-skeleton')).toBeInTheDocument();
  });

  it('crossfades back to content when loading ends', async () => {
    const { rerender } = renderWithTheme(
      <Card loading title="Title">
        Body text
      </Card>,
    );
    rerender(
      <ThemeProvider>
        <MotionConfig reducedMotion="always">
          <Card loading={false} title="Title">
            Body text
          </Card>
        </MotionConfig>
      </ThemeProvider>,
    );
    expect(await screen.findByText('Body text')).toBeInTheDocument();
  });
});
