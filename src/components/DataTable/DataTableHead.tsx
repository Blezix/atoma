import type { PointerEvent } from 'react';
import Checkbox from '@mui/material/Checkbox';
import { ArrowUp } from 'lucide-react';
import { showCutText } from '../../utils/showCutText';
import { getWidth } from './DataTableRow';
import { HiddenText } from './DataTable.styles';
import type { DataTableColumn, DataTableSort } from './DataTable.types';

const MIN_WIDTH = 64;

export type DataTableHeadProps = {
  columns: readonly DataTableColumn<unknown>[];
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort) => void;
  /** Gets the widths of all shown columns, since from now on none of them is automatic. */
  onResize?: (widths: number[]) => void;
  onResetWidth: (id: string) => void;
  selectable: boolean;
  allSelected: boolean;
  someSelected: boolean;
  selectDisabled: boolean;
  onSelectAll: () => void;
  withActions: boolean;
  selectAllLabel: string;
  actionsLabel: string;
  resizeLabel: string;
};

export function DataTableHead({
  columns,
  sort,
  onSortChange,
  onResize,
  onResetWidth,
  selectable,
  allSelected,
  someSelected,
  selectDisabled,
  onSelectAll,
  withActions,
  selectAllLabel,
  actionsLabel,
  resizeLabel,
}: DataTableHeadProps) {
  // Only CSS variables change while dragging, React and the rows get the result at the end.
  const startResize = (event: PointerEvent<HTMLElement>, index: number) => {
    const handle = event.currentTarget;
    const table = handle.closest('table');
    if (event.button !== 0 || !table) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);

    const startX = event.clientX;
    const widths = Array.from(
      table.querySelectorAll<HTMLElement>('thead [data-column]'),
      // Rounded up, they would not fit and the table would scroll by a pixel.
      (header) => Math.floor(header.getBoundingClientRect().width),
    );
    const startWidth = widths[index];
    let moved = false;

    const move = ({ clientX }: globalThis.PointerEvent) => {
      if (!moved && Math.abs(clientX - startX) < 3) return;
      if (!moved) {
        moved = true;
        widths.forEach((width, i) => table.style.setProperty(`--column-${i}`, `${width}px`));
        table.dataset.resized = 'true';
      }
      widths[index] = Math.max(MIN_WIDTH, Math.round(startWidth + clientX - startX));
      table.style.setProperty(`--column-${index}`, `${widths[index]}px`);
    };
    const stop = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', stop);
      handle.removeEventListener('pointercancel', stop);
      if (moved) onResize?.(widths);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  };

  return (
    <thead
      role="rowgroup"
      data-controls={
        selectable || (onSortChange && columns.some((column) => column.sortable)) || undefined
      }
    >
      <tr role="row">
        {selectable && (
          <th role="columnheader" data-cell="select">
            <Checkbox
              size="small"
              checked={allSelected}
              indeterminate={someSelected && !allSelected}
              disabled={selectDisabled}
              onChange={onSelectAll}
              slotProps={{ input: { 'aria-label': selectAllLabel } }}
            />
          </th>
        )}
        {columns.map((column, index) => {
          const active = sort?.id === column.id;
          const canSort = column.sortable && onSortChange;
          return (
            <th
              key={column.id}
              role="columnheader"
              data-column
              data-align={column.align}
              style={getWidth(column, index)}
              aria-sort={
                canSort ? (active ? (sort.desc ? 'descending' : 'ascending') : 'none') : undefined
              }
              onMouseEnter={canSort ? undefined : showCutText}
            >
              {canSort ? (
                <button
                  type="button"
                  onClick={() => onSortChange({ id: column.id, desc: active && !sort.desc })}
                >
                  <span onMouseEnter={showCutText}>{column.header}</span>
                  <ArrowUp aria-hidden />
                </button>
              ) : (
                column.header
              )}
              {onResize && (
                <span
                  data-resize
                  aria-hidden
                  title={resizeLabel}
                  onPointerDown={(event) => startResize(event, index)}
                  onDoubleClick={() => onResetWidth(column.id)}
                />
              )}
            </th>
          );
        })}
        {onResize && <th aria-hidden data-cell="filler" />}
        {withActions && (
          <th role="columnheader" data-cell="actions">
            <HiddenText>{actionsLabel}</HiddenText>
          </th>
        )}
      </tr>
    </thead>
  );
}
