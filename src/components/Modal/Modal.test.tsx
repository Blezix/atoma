import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { LoadingProvider } from '../../context/LoadingContext';
import { Button } from '../Button';
import { Input } from '../Input';
import { Modal } from './Modal';

const wrap = (ui: React.ReactElement) => <AtomaProvider>{ui}</AtomaProvider>;
const backdropClick = () => {
  const container = document.querySelector('.MuiDialog-container')!;
  fireEvent.mouseDown(container);
  fireEvent.click(container);
};

describe('Modal', () => {
  it('is named by its title and closes with the button, Escape and a click outside', () => {
    const onClose = vi.fn();
    render(
      wrap(
        <Modal open onClose={onClose} title="Client">
          Body text
        </Modal>,
      ),
    );
    const dialog = screen.getByRole('dialog', { name: 'Client' });
    expect(dialog).toHaveTextContent('Body text');
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.keyDown(dialog, { key: 'Escape' });
    backdropClick();
    expect(onClose).toHaveBeenCalledTimes(3);
    expect(onClose).toHaveBeenCalledWith();
  });

  it('submits as a form without reaching a form around it', () => {
    const onSubmit = vi.fn();
    const onOuterSubmit = vi.fn();
    const onClose = vi.fn();
    render(
      wrap(
        <form onSubmit={onOuterSubmit}>
          <Modal
            open
            onClose={onClose}
            title="Client"
            onSubmit={onSubmit}
            actions={<Button type="submit">Save</Button>}
          >
            <Input label="City" />
          </Modal>
        </form>,
      ),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].defaultPrevented).toBe(true);
    expect(onOuterSubmit).not.toHaveBeenCalled();
    // Typed text is not lost by a click outside.
    backdropClick();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('blocks closing and submitting while busy, but keeps the content', () => {
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    render(
      wrap(
        <Modal open busy onClose={onClose} title="Client" onSubmit={onSubmit}>
          <Input label="City" />
        </Modal>,
      ),
    );
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    fireEvent.submit(document.querySelector('form')!);
    expect(screen.getByRole('button', { name: 'Close' })).toBeDisabled();
    expect(screen.getByLabelText('City')).toBeEnabled();
    expect(onClose).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows a skeleton while loading and can still be closed', () => {
    const onClose = vi.fn();
    render(
      wrap(
        <LoadingProvider loading>
          <Modal open onClose={onClose} title="Client" actions={<Button>Save</Button>}>
            Body text
          </Modal>
        </LoadingProvider>,
      ),
    );
    expect(screen.queryByText('Body text')).toBeNull();
    expect(document.querySelectorAll('.MuiSkeleton-root')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps the last content while closing', async () => {
    function Example() {
      const [client, setClient] = useState<string | undefined>('Acme');
      return (
        <Modal open={!!client} onClose={() => setClient(undefined)} title={`Client ${client}`}>
          {client}
        </Modal>
      );
    }
    render(wrap(<Example />));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.getByText('Client Acme').closest('[inert]')).not.toBeNull();
    await waitFor(() => expect(screen.queryByText('Client Acme')).toBeNull());
  });
});
