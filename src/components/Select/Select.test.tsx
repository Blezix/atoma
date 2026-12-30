import { createRef, useState, type ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { Select } from './Select';

const currencies = [
  { value: 'PLN', label: 'Zloty' },
  { value: 'EUR', label: 'Euro' },
  { value: 'USD', label: 'Dollar', disabled: true },
];

const users = [
  { id: 1, name: 'Anna Nowak', email: 'anna@example.com' },
  { id: 2, name: 'Jan Kowalski', email: 'jan@example.com' },
  { id: 3, name: 'Ewa Lis', email: 'ewa@example.com' },
];

const userProps = {
  options: users,
  getOptionValue: (user: (typeof users)[number]) => user.id,
  getOptionLabel: (user: (typeof users)[number]) => user.name,
};

function renderWithTheme(ui: ReactElement) {
  return render(<AtomaProvider>{ui}</AtomaProvider>);
}

const open = () => fireEvent.mouseDown(screen.getByRole('combobox'));
const pick = (name: string) => fireEvent.click(screen.getByRole('option', { name }));

describe('Select', () => {
  it('picks a basic option and passes the value with the option', () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Select label="Currency" options={currencies} value="PLN" onChange={onChange} />,
    );
    expect(screen.getByRole('combobox', { name: 'Currency' })).toHaveValue('Zloty');
    open();
    expect(screen.getByRole('option', { name: 'Zloty' })).toHaveAttribute('aria-selected', 'true');
    pick('Euro');
    expect(onChange).toHaveBeenCalledWith('EUR', currencies[1]);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('reads own objects and passes the whole object as the second argument', () => {
    const onChange = vi.fn();
    renderWithTheme(<Select label="Owner" {...userProps} value={2} onChange={onChange} />);
    expect(screen.getByRole('combobox')).toHaveValue('Jan Kowalski');
    open();
    pick('Anna Nowak');
    expect(onChange).toHaveBeenCalledWith(1, users[0]);
  });

  it('does not pick a disabled option', () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Select label="Currency" options={currencies} value={null} onChange={onChange} />,
    );
    open();
    expect(screen.getByRole('option', { name: 'Dollar' })).toHaveAttribute('aria-disabled', 'true');
    pick('Dollar');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('adds and removes values when multiple and ignores empty ones', () => {
    const onChange = vi.fn();
    function Example() {
      const [value, setValue] = useState<number[]>([undefined as unknown as number]);
      return (
        <Select
          label="Owners"
          {...userProps}
          multiple
          required
          value={value}
          onChange={(next, options) => {
            setValue(next);
            onChange(next, options);
          }}
        />
      );
    }
    renderWithTheme(<Example />);
    expect(screen.getByRole('combobox')).toBeRequired();
    open();
    pick('Anna Nowak');
    pick('Ewa Lis');
    expect(onChange).toHaveBeenLastCalledWith([1, 3], [users[0], users[2]]);
    pick('Anna Nowak');
    expect(onChange).toHaveBeenLastCalledWith([3], [users[2]]);
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace' });
    expect(onChange).toHaveBeenLastCalledWith([], []);
  });

  it('works from the keyboard without submitting the form', () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Select label="Currency" options={currencies} value={null} onChange={onChange} />,
    );
    const field = screen.getByRole('combobox');
    expect(fireEvent.keyDown(field, { key: 'Enter' })).toBe(false);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.keyDown(field, { key: 'ArrowDown' });
    fireEvent.keyDown(field, { key: ' ' });
    expect(onChange).toHaveBeenCalledWith('PLN', currencies[0]);
  });

  it('filters the options when searchable and picks the first match', () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Select
        label="Owner"
        {...userProps}
        searchable
        value={null}
        onChange={onChange}
        emptyLabel="Nobody"
      />,
    );
    const field = screen.getByRole('combobox');
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: 'kow' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.change(field, { target: { value: 'xyz' } });
    expect(screen.getByText('Nobody')).toBeInTheDocument();
    fireEvent.change(field, { target: { value: 'kow' } });
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith(2, users[1]);
  });

  it('keeps the typed text when the options are recreated', () => {
    const ui = () => (
      <AtomaProvider>
        <Select
          label="Owner"
          searchable
          options={users.map((user) => ({ ...user }))}
          getOptionValue={(user) => user.id}
          getOptionLabel={(user) => user.name}
          value={1}
        />
      </AtomaProvider>
    );
    const { rerender } = render(ui());
    const field = screen.getByRole('combobox');
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: 'ew' } });
    rerender(ui());
    expect(field).toHaveValue('ew');
  });

  it('clears to null', () => {
    const onChange = vi.fn();
    renderWithTheme(
      <Select label="Currency" options={currencies} clearable value="EUR" onChange={onChange} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(onChange).toHaveBeenCalledWith(null, null);
  });

  it('shows the label once the options arrive', () => {
    const ui = (options: typeof users) => (
      <AtomaProvider>
        <Select label="Owner" {...userProps} options={options} value={3} />
      </AtomaProvider>
    );
    const { rerender } = render(ui([]));
    expect(screen.getByRole('combobox')).toHaveValue('');
    rerender(ui(users));
    expect(screen.getByRole('combobox')).toHaveValue('Ewa Lis');
  });

  it('renders custom options with the original object', () => {
    renderWithTheme(
      <Select
        label="Owner"
        {...userProps}
        value={1}
        renderOption={(user, { selected }) => `${user.email}${selected ? ' (current)' : ''}`}
      />,
    );
    open();
    const list = within(screen.getByRole('listbox'));
    expect(list.getByText('anna@example.com (current)')).toBeInTheDocument();
    expect(list.getByText('jan@example.com')).toBeInTheDocument();
  });

  it('connects the error, the ref and the form value', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = renderWithTheme(
      <Select
        ref={ref}
        label="Currency"
        name="currency"
        options={currencies}
        value="EUR"
        error="Not available"
      />,
    );
    const field = screen.getByRole('combobox');
    expect(ref.current).toBe(field);
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription('Not available');
    expect(container.querySelector('input[type="hidden"][name="currency"]')).toHaveValue('EUR');
  });

  it('does not open when disabled', () => {
    renderWithTheme(<Select label="Currency" options={currencies} value="PLN" disabled />);
    open();
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Enter' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});
