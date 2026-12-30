import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { LoadingProvider } from '../../context/LoadingContext';
import { Button } from './Button';

function renderWithTheme(ui: React.ReactElement) {
  return render(<AtomaProvider>{ui}</AtomaProvider>);
}

describe('Button', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children in idle state', () => {
    renderWithTheme(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('disables and marks aria-busy while loading', () => {
    renderWithTheme(<Button loading>Save</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('does not call onClick while loading', () => {
    const onClick = vi.fn();
    renderWithTheme(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('inherits loading from context when prop is undefined', () => {
    renderWithTheme(
      <LoadingProvider loading={true}>
        <Button>Save</Button>
      </LoadingProvider>,
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('confirmable requires two clicks to fire onClick', () => {
    const onClick = vi.fn();
    renderWithTheme(
      <Button confirmable onClick={onClick}>
        Delete
      </Button>,
    );
    const btn = screen.getByRole('button');

    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('confirmable resets after timeout', () => {
    const onClick = vi.fn();
    renderWithTheme(
      <Button confirmable confirmTimeoutMs={1000} onClick={onClick}>
        Delete
      </Button>,
    );
    const btn = screen.getByRole('button');

    fireEvent.click(btn);
    act(() => {
      vi.advanceTimersByTime(1100);
    });

    // After timeout, confirming state is reset — next click must again require confirmation.
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('calls onSuccessAutoReset after successResetMs', () => {
    const onReset = vi.fn();
    renderWithTheme(
      <Button success successResetMs={500} onSuccessAutoReset={onReset}>
        Save
      </Button>,
    );

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('keeps its accessible name while loading', () => {
    renderWithTheme(<Button loading>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-status', 'loading');
  });

  it('exposes only the active label when confirmable', () => {
    renderWithTheme(
      <Button confirmable confirmLabel="Sure?">
        Delete
      </Button>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('button', { name: 'Sure?' })).toBeInTheDocument();
  });

  it('passes MUI props through', () => {
    renderWithTheme(
      <Button variant="outlined" color="error" size="small" href="/remove">
        Remove
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Remove' });
    expect(link).toHaveAttribute('href', '/remove');
    expect(link).toHaveClass('MuiButton-outlined', 'MuiButton-colorError', 'MuiButton-sizeSmall');
  });
});
