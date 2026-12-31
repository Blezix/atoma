import { afterEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { ColorModeButton } from './ColorModeButton';

const root = document.documentElement;

afterEach(() => {
  localStorage.clear();
  root.removeAttribute('data-theme');
});

it('switches between light and dark and saves the choice', () => {
  const onClick = vi.fn();
  render(<AtomaProvider><ColorModeButton onClick={onClick} /></AtomaProvider>);
  const button = screen.getByRole('button', { name: 'Change color mode' });
  fireEvent.click(button);
  expect(root).toHaveAttribute('data-theme', 'dark');
  expect(localStorage.getItem('atoma-mode')).toBe('dark');
  fireEvent.click(button);
  expect(root).toHaveAttribute('data-theme', 'light');
  expect(onClick).toHaveBeenCalledTimes(2);
});
