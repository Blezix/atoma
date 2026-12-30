import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { LoadingProvider } from '../../context/LoadingContext';
import { ConfirmModal, type ConfirmModalProps } from '.';

function setup(props: Partial<ConfirmModalProps> = {}) {
  const onClose = vi.fn();
  const onConfirm = vi.fn();
  render(
    <AtomaProvider>
      <LoadingProvider loading>
        <ConfirmModal
          open
          onClose={onClose}
          onConfirm={onConfirm}
          title="Delete the client?"
          confirmLabel="Delete"
          {...props}
        >
          This cannot be undone.
        </ConfirmModal>
      </LoadingProvider>
    </AtomaProvider>,
  );
  return { onClose, onConfirm };
}

describe('ConfirmModal', () => {
  it('is an alert dialog with a name, a description and focus on cancel', () => {
    setup();
    const dialog = screen.getByRole('alertdialog', { name: 'Delete the client?' });
    expect(dialog).toHaveAccessibleDescription('This cannot be undone.');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it('calls onConfirm and leaves closing to the parent', () => {
    const { onClose, onConfirm } = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('blocks both answers and Escape while busy', () => {
    const { onClose } = setup({ busy: true });
    fireEvent.keyDown(screen.getByRole('alertdialog'), { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute('aria-busy', 'true');
  });
});
