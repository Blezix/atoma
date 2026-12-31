import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { plPL } from '@mui/material/locale';
import { AtomaProvider } from '../../theme';
import { Modal } from '../Modal';
import { notify } from './index';

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });
const shown = () => document.querySelectorAll('[data-notification]').length;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  act(() => notify.close());
  wait(1000);
  vi.useRealTimers();
});

describe('notify', () => {
  it('shows a message with a description in a live region', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    const region = document.querySelector('[aria-live="polite"]');
    expect(region).toBeEmptyDOMElement();
    act(() => void notify.error('Could not save', { description: 'No connection' }));
    expect(region).toHaveTextContent('Could not save');
    expect(region).toHaveTextContent('No connection');
  });

  it('closes by itself, errors later, and never with a null or infinite duration', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    act(() => {
      notify.success('Saved');
      notify.error('Failed');
      notify.info('Stays', { duration: null });
    });
    wait(4800);
    expect(shown()).toBe(3);
    wait(500);
    expect(screen.queryByText('Saved')).toBeNull();
    wait(5000);
    expect(screen.queryByText('Failed')).toBeNull();
    act(() => void notify.info('Forever', { duration: Infinity }));
    wait(60000);
    expect(shown()).toBe(2);
  });

  it('waits while the focus is inside or the page is hidden', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    act(() => void notify.success('Saved'));
    act(() => screen.getByRole('button', { name: 'Close' }).focus());
    wait(20000);
    expect(shown()).toBe(1);

    act(() => screen.getByRole('button', { name: 'Close' }).blur());
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    wait(20000);
    expect(shown()).toBe(1);

    hidden.mockRestore();
    wait(5500);
    expect(shown()).toBe(0);
  });

  it('shows three at once and the rest when there is room', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    act(() => ['One', 'Two', 'Three', 'Four'].forEach((text) => notify.success(text)));
    expect(shown()).toBe(3);
    expect(screen.queryByText('Four')).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: 'Close' })[0]!);
    wait(200);
    expect(screen.queryByText('One')).toBeNull();
    expect(screen.getByText('Four')).toBeInTheDocument();
  });

  it('does not repeat a visible message, only restarts its time', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    act(() => void notify.success('Saved'));
    wait(4000);
    act(() => void notify.success('Saved'));
    expect(shown()).toBe(1);
    wait(4000);
    expect(shown()).toBe(1);
    wait(1500);
    expect(shown()).toBe(0);
  });

  it('keeps equal messages with actions apart, and an action closes its own', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    const undoFirst = vi.fn();
    const undoSecond = vi.fn();
    act(() => {
      notify.success('Deleted', { action: { label: 'Undo', onClick: undoFirst } });
      notify.success('Deleted', { action: { label: 'Undo', onClick: undoSecond } });
    });
    expect(shown()).toBe(2);
    const [first] = screen.getAllByRole('button', { name: 'Undo' });
    fireEvent.click(first!);
    wait(200);
    expect(undoFirst).toHaveBeenCalledTimes(1);
    expect(undoSecond).not.toHaveBeenCalled();
    expect(shown()).toBe(1);
  });

  it('closes one by id or all', () => {
    render(<AtomaProvider>Page</AtomaProvider>);
    let id = 0;
    act(() => {
      id = notify.info('First');
      notify.info('Second');
      notify.info('Third');
    });
    act(() => notify.close(id));
    wait(200);
    expect(screen.queryByText('First')).toBeNull();
    expect(shown()).toBe(2);
    act(() => notify.close());
    wait(200);
    expect(shown()).toBe(0);
  });

  it('gives the focus back after closing', () => {
    render(<AtomaProvider><button>Save</button></AtomaProvider>);
    const save = screen.getByRole('button', { name: 'Save' });
    act(() => save.focus());
    act(() => void notify.success('Saved'));
    const close = screen.getByRole('button', { name: 'Close' });
    act(() => close.focus());
    fireEvent.click(close);
    expect(save).toHaveFocus();
  });

  it('stays readable for screen readers while a modal is open', async () => {
    const page = (open: boolean) => (
      <AtomaProvider><Modal open={open} onClose={() => {}} title="Client" /></AtomaProvider>
    );
    const { rerender } = render(page(false));
    rerender(page(true));
    await act(async () => {});
    expect(document.querySelector('[aria-live="polite"]')).not.toHaveAttribute('aria-hidden');
  });

  it('shows once with nested providers', () => {
    render(<AtomaProvider><AtomaProvider>Page</AtomaProvider></AtomaProvider>);
    act(() => void notify.success('Saved'));
    expect(shown()).toBe(1);
  });

  it('takes the name of the close button from a MUI language pack', () => {
    render(<AtomaProvider theme={plPL}>Page</AtomaProvider>);
    act(() => void notify.success('Zapisano'));
    expect(screen.getByRole('button', { name: 'Zamknij' })).toBeInTheDocument();
  });

  it('does nothing on the server', () => {
    vi.stubGlobal('window', undefined);
    const id = notify.success('Saved');
    vi.unstubAllGlobals();
    expect(id).toBe(0);
    expect(renderToString(<AtomaProvider>Page</AtomaProvider>)).not.toContain('Saved');
  });
});
