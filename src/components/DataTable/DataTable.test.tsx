import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { plPL } from '@mui/material/locale';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { AtomaProvider } from '../../theme';
import { resolveColumns } from './columnConfig';
import { DataTable } from './DataTable';
import type { DataTableColumn, DataTableColumnConfig, DataTableProps } from './DataTable.types';

type Client = { id: number; name: string; value: number };

const rows: Client[] = [
  { id: 1, name: 'Anna', value: 10 },
  { id: 2, name: 'Jan', value: 20 },
];
const columns: DataTableColumn<Client>[] = [
  { id: 'name', header: 'Name', cell: (c) => c.name, sortable: true },
  { id: 'value', header: 'Value', cell: (c) => c.value, align: 'right', phone: false },
];

const wrap = (props: Partial<DataTableProps<Client, number>> = {}) => (
  <AtomaProvider>
    <DataTable
      {...({ label: 'Clients', rows, getRowId: (c) => c.id, columns, ...props } as DataTableProps<
        Client,
        number
      >)}
    />
  </AtomaProvider>
);
const bodyRows = () => screen.getAllByRole('row').slice(1);
const paging = { total: 45, page: 2, pageSize: 10, onPageChange: () => {} };

describe('DataTable', () => {
  it('shows the rows in a named table', () => {
    render(wrap());
    expect(screen.getByRole('table', { name: 'Clients' })).toBeInTheDocument();
    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual(['Name', 'Value']);
    expect(bodyRows().map((row) => row.textContent)).toEqual(['Anna10', 'Jan20']);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('reports sorting and shows its direction', () => {
    const onSortChange = vi.fn();
    const { rerender } = render(wrap({ onSortChange }));
    const header = () => screen.getByRole('columnheader', { name: 'Name' });
    expect(header()).toHaveAttribute('aria-sort', 'none');
    fireEvent.click(within(header()).getByRole('button'));
    expect(onSortChange).toHaveBeenLastCalledWith({ id: 'name', desc: false });

    rerender(wrap({ onSortChange, sort: { id: 'name', desc: false } }));
    expect(header()).toHaveAttribute('aria-sort', 'ascending');
    fireEvent.click(within(header()).getByRole('button'));
    expect(onSortChange).toHaveBeenLastCalledWith({ id: 'name', desc: true });
    expect(screen.getByRole('columnheader', { name: 'Value' })).not.toHaveAttribute('aria-sort');
  });

  it('selects one row or the whole page and keeps rows from other pages', () => {
    const onSelectedChange = vi.fn();
    const { rerender } = render(wrap({ selected: [9], onSelectedChange }));
    const all = () => screen.getByRole('checkbox', { name: 'Select all' });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select row Jan' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith([9, 2]);
    fireEvent.click(all());
    expect(onSelectedChange).toHaveBeenLastCalledWith([9, 1, 2]);

    rerender(wrap({ selected: [9, 1, 2], onSelectedChange }));
    expect(all()).toBeChecked();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select row Anna' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith([9, 2]);
    fireEvent.click(all());
    expect(onSelectedChange).toHaveBeenLastCalledWith([9]);
  });

  it('redraws only the row that was selected', () => {
    const cell = vi.fn((c: Client) => c.name);
    const counted = [{ id: 'name', header: 'Name', cell }];
    function Selectable() {
      const [selected, setSelected] = useState<number[]>([]);
      return wrap({
        columns: counted,
        selected,
        onSelectedChange: setSelected,
        rowHref: (c) => `#${c.id}`,
        rowActions: () => [{ label: 'Delete', onClick: () => {} }],
      });
    }
    render(<Selectable />);
    cell.mockClear();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select row Jan' }));
    expect(cell.mock.calls.map(([c]) => c.name)).toEqual(['Jan']);
  });

  it('opens the link of the row from anywhere but its controls', () => {
    const onLinkClick = vi.fn((event: MouseEvent) => event.preventDefault());
    render(
      wrap({
        rowHref: (c) => c.id === 1 && '/client/1',
        onSelectedChange: () => {},
      }),
    );
    const link = screen.getByRole('link', { name: 'Anna' });
    expect(link).toHaveAttribute('href', '/client/1');
    expect(screen.getAllByRole('link')).toHaveLength(1);

    link.addEventListener('click', onLinkClick);
    fireEvent.click(screen.getByRole('cell', { name: '10' }), { ctrlKey: true });
    expect(onLinkClick).toHaveBeenCalledTimes(1);
    expect(onLinkClick.mock.calls[0][0].ctrlKey).toBe(true);
    fireEvent.click(link);
    expect(onLinkClick).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('checkbox', { name: 'Select row Anna' }));
    expect(onLinkClick).toHaveBeenCalledTimes(2);
  });

  it('opens one menu with the actions of the row', () => {
    const remove = vi.fn();
    render(
      wrap({
        rowActions: (c) => [c.id === 2 && { label: 'Delete', onClick: () => remove(c.name) }],
      }),
    );
    expect(screen.queryByRole('button', { name: 'Actions Anna' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Actions Jan' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(remove).toHaveBeenCalledWith('Jan');
  });

  it('shows the range and changes the page', () => {
    const onPageChange = vi.fn();
    const { rerender } = render(wrap({ ...paging, onPageChange }));
    expect(screen.getByText('11–20 / 45')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /next page/i }));
    expect(onPageChange).toHaveBeenCalledWith(3, 10);
    rerender(wrap({ ...paging, total: 2, page: 1 }));
    expect(screen.getByText('1–2 / 2')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('changes the rows per page and stays at the first visible row', () => {
    const onPageChange = vi.fn();
    const props = { ...paging, page: 5, pageSizeOptions: [10, 25], onPageChange };
    const { rerender } = render(wrap(props));
    const field = () => screen.queryByRole('combobox', { name: 'Rows per page:' });
    fireEvent.mouseDown(field()!);
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['10', '25']);
    fireEvent.click(screen.getByRole('option', { name: '25' }));
    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange).toHaveBeenCalledWith(2, 25);

    rerender(wrap({ ...props, page: 1, pageSize: 100 }));
    expect(field()).toHaveValue('100');
    rerender(wrap({ ...props, page: 1, total: 10 }));
    expect(field()).toBeNull();
  });

  it('takes the label of the rows per page from the MUI language pack', () => {
    render(
      <AtomaProvider theme={plPL}>
        <DataTable
          label="Clients"
          rows={rows}
          getRowId={(c) => c.id}
          columns={columns}
          {...paging}
          pageSizeOptions={[10, 25]}
        />
      </AtomaProvider>,
    );
    expect(screen.getByRole('combobox', { name: 'Wierszy na stronę:' })).toBeInTheDocument();
  });

  it('shows a skeleton at first and keeps the rows later', () => {
    const { rerender, container } = render(wrap({ ...paging, rows: [], total: 0, loading: true }));
    expect(container.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(screen.queryByText('No results')).toBeNull();
    rerender(wrap({ loading: true }));
    expect(bodyRows()).toHaveLength(2);
    expect(container.querySelector('tbody')).toHaveAttribute('data-busy');
    rerender(wrap({ rows: [], empty: 'No clients' }));
    expect(screen.getByRole('cell', { name: 'No clients' })).toBeInTheDocument();
  });

  it('renders on the server', () => {
    expect(renderToString(wrap({ rowHref: (c) => `/client/${c.id}` }))).toContain('/client/1');
  });
});

const manyColumns: DataTableColumn<Client>[] = [
  { id: 'name', header: 'Name', cell: (c) => c.name },
  { id: 'value', header: 'Value', cell: (c) => c.value },
  { id: 'city', header: 'City', cell: () => 'Kraków', hideable: false },
  { id: 'note', header: 'Note', cell: () => 'Late', defaultHidden: true },
];
const headers = () =>
  screen
    .getAllByRole('columnheader')
    .map((th) => th.textContent)
    .filter(Boolean);

describe('DataTable columns', () => {
  it('fits a saved layout to the current columns', () => {
    const resolve = (config?: DataTableColumnConfig) => resolveColumns(manyColumns as never, config);
    expect(resolve()).toEqual({
      order: ['name', 'value', 'city', 'note'],
      hidden: ['note'],
      widths: {},
    });
    // The first column stays first, removed columns are dropped and new ones go last.
    expect(resolve({ order: ['city', 'gone', 'name'], hidden: ['name', 'city'] })).toEqual({
      order: ['name', 'city', 'value', 'note'],
      hidden: ['note'],
      widths: {},
    });
    expect(resolve({ order: ['name', 'note'], hidden: [] }).hidden).toEqual([]);
    expect(resolve({ hidden: ['value'] }).hidden).toEqual(['value']);
  });

  it('shows the columns as saved', () => {
    const { container } = render(
      wrap({
        columns: manyColumns,
        columnConfig: { order: ['name', 'note', 'city', 'value'], hidden: ['value'], widths: { note: 90 } },
      }),
    );
    expect(headers()).toEqual(['Name', 'Note', 'City']);
    expect(bodyRows()[0]).toHaveTextContent('AnnaLateKraków');
    expect(container.querySelector('table')?.style.getPropertyValue('--column-1')).toBe('90px');
    expect(screen.queryByRole('button', { name: 'Columns' })).toBeNull();
  });

  it('hides, moves and restores columns from the list', () => {
    const onChange = vi.fn();
    function Configurable() {
      const [config, setConfig] = useState<DataTableColumnConfig>();
      return wrap({
        columns: manyColumns,
        columnConfig: config,
        onColumnConfigChange: (next) => {
          onChange(next);
          setConfig(next);
        },
      });
    }
    render(<Configurable />);
    fireEvent.click(screen.getByRole('button', { name: 'Columns' }));
    const panel = within(screen.getByRole('dialog', { name: 'Columns' }));
    const shown = () =>
      Array.from(document.querySelectorAll('th[data-column]'), (th) => th.textContent);

    expect(panel.getByRole('checkbox', { name: 'Name' })).toBeDisabled();
    expect(panel.getByRole('checkbox', { name: 'City' })).toBeDisabled();
    fireEvent.click(panel.getByRole('checkbox', { name: 'Note' }));
    expect(shown()).toEqual(['Name', 'Value', 'City', 'Note']);
    fireEvent.click(panel.getByRole('checkbox', { name: 'Value' }));
    expect(shown()).toEqual(['Name', 'City', 'Note']);

    fireEvent.keyDown(panel.getByRole('button', { name: 'Move: Note' }), { key: 'ArrowUp' });
    expect(shown()).toEqual(['Name', 'Note', 'City']);
    expect(onChange).toHaveBeenLastCalledWith({
      order: ['name', 'value', 'note', 'city'],
      hidden: ['value'],
      widths: {},
    });

    fireEvent.click(panel.getByRole('button', { name: 'Restore defaults' }));
    expect(shown()).toEqual(['Name', 'Value', 'City']);
  });

  it('does not redraw the rows for a new width or an equal layout', () => {
    const cell = vi.fn((c: Client) => c.name);
    const counted = [{ id: 'name', header: 'Name', cell }];
    const { rerender } = render(wrap({ columns: counted, columnConfig: { widths: { name: 100 } } }));
    cell.mockClear();
    rerender(wrap({ columns: counted, columnConfig: { order: ['name'], widths: { name: 200 } } }));
    expect(cell).not.toHaveBeenCalled();
  });

  it('resets the width with a double click', () => {
    const onColumnConfigChange = vi.fn();
    const { container } = render(
      wrap({ columnConfig: { widths: { name: 100, value: 80 } }, onColumnConfigChange }),
    );
    fireEvent.doubleClick(container.querySelector('[data-resize]')!);
    expect(onColumnConfigChange).toHaveBeenCalledWith({
      order: ['name', 'value'],
      hidden: [],
      widths: { value: 80 },
    });
  });
});
