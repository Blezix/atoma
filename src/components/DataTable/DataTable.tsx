'use client';

import { forwardRef, useId, useMemo, useState, type ComponentPropsWithoutRef } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Pagination from '@mui/material/Pagination';
import Skeleton from '@mui/material/Skeleton';
import { useTheme } from '@mui/material/styles';
import { useEventCallback } from '@mui/material/utils';
import { LoadingProvider, useLoading } from '../../context/LoadingContext';
import { Select } from '../Select';
import { resolveColumns } from './columnConfig';
import { ColumnsMenu } from './ColumnsMenu';
import { DataTableHead } from './DataTableHead';
import { cellProps, DataTableRow } from './DataTableRow';
import {
  Footer,
  PageSize,
  Root,
  Scroller,
  Table,
  Toolbar,
  ToolbarContent,
} from './DataTable.styles';
import type {
  DataTableAction,
  DataTableColumnConfig,
  DataTableComponent,
  DataTableOwnProps,
  DataTableRowId,
} from './DataTable.types';

// The public types tie these together. Here a row is opaque and read only through the callbacks.
type InnerProps = DataTableOwnProps<unknown, DataTableRowId> & {
  total?: number;
  page?: number;
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  onPageChange?: (page: number, pageSize: number) => void;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children'>;

const MAX_SKELETON_ROWS = 10;
const nothingSelected: readonly DataTableRowId[] = [];

const DataTableInner = forwardRef<HTMLDivElement, InnerProps>(function DataTable(
  {
    rows,
    getRowId,
    columns,
    columnConfig,
    onColumnConfigChange,
    label,
    total = 0,
    page,
    pageSize = 5,
    pageSizeOptions,
    onPageChange,
    sort,
    onSortChange,
    selected = nothingSelected,
    onSelectedChange,
    rowHref,
    rowActions,
    toolbar,
    empty = 'No results',
    loading: loadingProp,
    selectLabel = 'Select row',
    selectAllLabel = 'Select all',
    actionsLabel = 'Actions',
    columnsLabel = 'Columns',
    searchColumnsLabel = 'Search columns',
    resetColumnsLabel = 'Restore defaults',
    moveColumnLabel = 'Move',
    resizeColumnLabel = 'Drag to change the width, double-click to reset it',
    pageSizeLabel: pageSizeLabelProp,
    ...rest
  },
  ref,
) {
  const id = useId();
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;
  const [menu, setMenu] = useState<{ anchor: HTMLElement; actions: DataTableAction[] }>();
  const [menuOpen, setMenuOpen] = useState(false);

  const configurable = onColumnConfigChange !== undefined;
  const config = resolveColumns(columns, columnConfig);
  const shownIds = config.order.filter((columnId) => !config.hidden.includes(columnId));
  const shownKey = JSON.stringify(shownIds);
  // Rows compare this list, so it has to stay the same when only a width or the object changes.
  const shownColumns = useMemo(
    () =>
      (JSON.parse(shownKey) as string[]).flatMap(
        (columnId) => columns.find((column) => column.id === columnId) ?? [],
      ),
    [columns, shownKey],
  );
  const widths = shownIds.flatMap((columnId, index) =>
    config.widths[columnId] ? [[`--column-${index}`, `${config.widths[columnId]}px`]] : [],
  );

  const changeConfig = (change: DataTableColumnConfig) =>
    onColumnConfigChange?.({ ...config, ...change });

  const handleResize = (next: number[]) =>
    changeConfig({
      widths: {
        ...config.widths,
        ...Object.fromEntries(shownIds.map((columnId, index) => [columnId, next[index]])),
      },
    });

  const handleResetWidth = (columnId: string) => {
    if (!config.widths[columnId]) return;
    const others = Object.entries(config.widths).filter(([other]) => other !== columnId);
    changeConfig({ widths: Object.fromEntries(others) });
  };

  const selectable = onSelectedChange !== undefined;
  const withActions = rowActions !== undefined;
  const selectedIds = new Set(selected);
  const pageIds = rows.map(getRowId);
  const selectedOnPage = pageIds.filter((rowId) => selectedIds.has(rowId)).length;
  const allSelected = rows.length > 0 && selectedOnPage === rows.length;
  const pageCount = Math.ceil(total / pageSize);

  const languagePack = useTheme().components?.MuiTablePagination?.defaultProps;
  const pageSizeLabel = pageSizeLabelProp ?? languagePack?.labelRowsPerPage ?? 'Rows per page:';
  // The size may come from the URL, so it does not have to be one of the options.
  const pageSizes = [...new Set([...(pageSizeOptions ?? []), pageSize])].sort((a, b) => a - b);

  const getActions = (row: unknown) =>
    (rowActions?.(row) ?? []).filter((action): action is DataTableAction => Boolean(action));

  const handleSelect = useEventCallback((rowId: DataTableRowId, checked: boolean) => {
    onSelectedChange?.(
      checked ? [...selected, rowId] : selected.filter((other) => other !== rowId),
    );
  });

  // Other pages keep their selection.
  const handleSelectAll = () => {
    const others = selected.filter((rowId) => !pageIds.includes(rowId));
    onSelectedChange?.(allSelected ? others : [...others, ...pageIds]);
  };

  const handleOpenActions = useEventCallback((row: unknown, anchor: HTMLElement) => {
    setMenu({ anchor, actions: getActions(row) });
    setMenuOpen(true);
  });

  const renderSkeleton = () =>
    Array.from({ length: Math.min(pageSize, MAX_SKELETON_ROWS) }, (_, rowIndex) => (
      <tr
        key={rowIndex}
        aria-hidden
        data-selectable={selectable || undefined}
        data-actions={withActions || undefined}
      >
        {selectable && <td data-cell="select" />}
        {shownColumns.map((column, index) => (
          <td key={column.id} {...cellProps(column, index)}>
            <Skeleton
              width={`${50 + ((rowIndex * 3 + index * 2) % 4) * 10}%`}
              sx={{ display: 'inline-block', minWidth: 64 }}
            />
          </td>
        ))}
        {configurable && <td data-cell="filler" />}
        {withActions && <td data-cell="actions" />}
      </tr>
    ));

  return (
    <Root {...rest} ref={ref} aria-busy={loading || undefined}>
      {(toolbar != null || configurable) && (
        <Toolbar>
          <ToolbarContent>{toolbar}</ToolbarContent>
          {configurable && (
            <LoadingProvider loading={false}>
              <ColumnsMenu
                columns={columns}
                config={config}
                onChange={changeConfig}
                label={columnsLabel}
                searchLabel={searchColumnsLabel}
                resetLabel={resetColumnsLabel}
                moveLabel={moveColumnLabel}
              />
            </LoadingProvider>
          )}
        </Toolbar>
      )}
      {/* The table shows loading by itself, so what is in its cells does not have to. */}
      <LoadingProvider loading={false}>
        <Scroller>
          {/* On a phone the rows are not displayed as a table, so the roles have to say what they are. */}
          <Table
            role="table"
            aria-label={label}
            style={Object.fromEntries(widths)}
            data-resized={widths.length > 0 || undefined}
          >
            <DataTableHead
              columns={shownColumns}
              sort={sort}
              onSortChange={onSortChange}
              onResize={configurable ? handleResize : undefined}
              onResetWidth={handleResetWidth}
              selectable={selectable}
              allSelected={allSelected}
              someSelected={selectedOnPage > 0}
              selectDisabled={rows.length === 0}
              onSelectAll={handleSelectAll}
              withActions={withActions}
              selectAllLabel={selectAllLabel}
              actionsLabel={actionsLabel}
              resizeLabel={resizeColumnLabel}
            />
            <tbody role="rowgroup" data-busy={(loading && rows.length > 0) || undefined}>
              {rows.map((row, index) => (
                <DataTableRow
                  key={pageIds[index]}
                  row={row}
                  rowId={pageIds[index]}
                  columns={shownColumns}
                  titleId={`${id}-${index}`}
                  href={rowHref?.(row) || undefined}
                  selectable={selectable}
                  selected={selectedIds.has(pageIds[index])}
                  onSelect={handleSelect}
                  withFiller={configurable}
                  withActions={withActions}
                  hasActions={getActions(row).length > 0}
                  onOpenActions={handleOpenActions}
                  selectLabel={selectLabel}
                  actionsLabel={actionsLabel}
                />
              ))}
              {rows.length === 0 &&
                (loading ? (
                  renderSkeleton()
                ) : (
                  <tr role="row">
                    <td
                      role="cell"
                      data-cell="empty"
                      colSpan={
                        shownColumns.length +
                        Number(selectable) +
                        Number(configurable) +
                        Number(withActions)
                      }
                    >
                      {empty}
                    </td>
                  </tr>
                ))}
            </tbody>
          </Table>
        </Scroller>
        {page !== undefined && (loading || total > 0) && (
          <Footer>
            {pageSizeOptions && total > pageSizes[0] && (
              <PageSize>
                <label htmlFor={`${id}-page-size`}>{pageSizeLabel}</label>
                <Select
                  id={`${id}-page-size`}
                  size="small"
                  options={pageSizes.map((size) => ({ value: size, label: String(size) }))}
                  value={pageSize}
                  onChange={(size) =>
                    onPageChange?.(Math.floor(((page - 1) * pageSize) / size) + 1, size)
                  }
                />
              </PageSize>
            )}
            {total > 0 ? (
              <span>
                {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} / {total}
              </span>
            ) : (
              <Skeleton width={80} />
            )}
            {pageCount > 1 && (
              <Pagination
                size="small"
                siblingCount={0}
                count={pageCount}
                page={page}
                onChange={(_, next) => onPageChange?.(next, pageSize)}
              />
            )}
          </Footer>
        )}
      </LoadingProvider>
      {/* One menu for all rows. */}
      {menu && (
        <Menu anchorEl={menu.anchor} open={menuOpen} onClose={() => setMenuOpen(false)}>
          {menu.actions.map((action) => (
            <MenuItem
              key={action.label}
              disabled={action.disabled}
              onClick={() => {
                setMenuOpen(false);
                action.onClick();
              }}
            >
              {action.icon}
              {action.label}
            </MenuItem>
          ))}
        </Menu>
      )}
    </Root>
  );
});

export const DataTable = DataTableInner as unknown as DataTableComponent;
