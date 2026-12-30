import { createRef, type ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { LoadingProvider } from '../../context/LoadingContext';
import { Input } from './Input';

function renderWithTheme(ui: ReactElement) {
  return render(<AtomaProvider>{ui}</AtomaProvider>);
}

describe('Input', () => {
  it('connects the label and the hint with the field', () => {
    renderWithTheme(<Input label="Company" hint="As in the register" required />);
    const input = screen.getByRole('textbox', { name: 'Company' });
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription('As in the register');
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('shows the error instead of the hint and marks the field as invalid', () => {
    renderWithTheme(<Input label="Email" hint="Work address" error="Wrong address" />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Wrong address');
    expect(screen.queryByText('Work address')).not.toBeInTheDocument();
  });

  it('passes the ref, events and native attributes to the input', () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const onBlur = vi.fn();
    renderWithTheme(
      <Input ref={ref} aria-label="Code" name="code" maxLength={6} {...{ onChange, onBlur }} />,
    );
    const input = screen.getByRole('textbox', { name: 'Code' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('name', 'code');
    expect(input).toHaveAttribute('maxlength', '6');
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it('supports a controlled value', () => {
    const { rerender } = renderWithTheme(<Input label="Name" value="a" onChange={() => {}} />);
    expect(screen.getByLabelText('Name')).toHaveValue('a');
    rerender(
      <AtomaProvider>
        <Input label="Name" value="b" onChange={() => {}} />
      </AtomaProvider>,
    );
    expect(screen.getByLabelText('Name')).toHaveValue('b');
  });

  it('renders a textarea when multiline', () => {
    renderWithTheme(<Input label="Note" multiline rows={2} defaultValue="Hello" />);
    const field = screen.getByRole('textbox', { name: 'Note' });
    expect(field.tagName).toBe('TEXTAREA');
    expect(field).toHaveValue('Hello');
  });

  it('toggles password visibility', () => {
    renderWithTheme(<Input label="Password" type="password" defaultValue="secret" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('keeps the typed value through loading, also from context', () => {
    const ui = (loading: boolean) => (
      <AtomaProvider>
        <LoadingProvider loading={loading}>
          <Input label="City" />
        </LoadingProvider>
      </AtomaProvider>
    );
    const { rerender, container } = render(ui(false));
    fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Gdynia' } });
    rerender(ui(true));
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    rerender(ui(false));
    expect(screen.getByRole('textbox', { name: 'City' })).toHaveValue('Gdynia');
  });
});
