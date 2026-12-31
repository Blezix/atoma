import { memo, type CSSProperties, type MouseEvent } from 'react';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import { Ellipsis } from 'lucide-react';
import { showCutText } from '../../utils/showCutText';
import { IconButton } from '../IconButton';
import type { DataTableColumn, DataTableRowId } from './DataTable.types';

// The table holds the widths set by the user, so a change of width does not redraw the rows.
export const getWidth = ({ width }: DataTableColumn<unknown>, index: number) => {
  const own = typeof width === 'number' ? `${width}px` : width;
  return {
    '--column-width': own ? `var(--column-${index}, ${own})` : `var(--column-${index})`,
  } as CSSProperties;
};

export const cellProps = (column: DataTableColumn<unknown>, index: number) => ({
  'data-cell': index === 0 ? 'title' : undefined,
  'data-label': index === 0 ? undefined : column.header,
  'data-align': column.align,
  'data-phone': column.phone,
  style: getWidth(column, index),
});

const CONTROLS =
  'a, button, input, label, select, textarea, [role="button"], [data-cell="select"], [data-cell="actions"]';

// A click anywhere in the row goes through the real link, so the router and ctrl + click work.
function openRow(event: MouseEvent<HTMLTableRowElement>) {
  const row = event.currentTarget;
  const target = event.target as Element;
  // A modal opened from a cell is outside the row, but React still sends its clicks here.
  if (!row.contains(target) || target.closest(CONTROLS)) return;
  if (window.getSelection()?.isCollapsed === false) return;

  const { ctrlKey, metaKey, shiftKey } = event;
  row
    .querySelector('[data-row-link]')
    ?.dispatchEvent(
      new window.MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey }),
    );
}

export type DataTableRowProps = {
  row: unknown;
  rowId: DataTableRowId;
  columns: readonly DataTableColumn<unknown>[];
  /** Id of the first cell, which names the controls of the row. */
  titleId: string;
  href?: string;
  selectable: boolean;
  selected: boolean;
  onSelect: (id: DataTableRowId, selected: boolean) => void;
  withFiller: boolean;
  withActions: boolean;
  hasActions: boolean;
  onOpenActions: (row: unknown, button: HTMLElement) => void;
  selectLabel: string;
  actionsLabel: string;
};

// Gets only values that stay the same, so selecting one row does not redraw the others.
export const DataTableRow = memo(function DataTableRow({
  row,
  rowId,
  columns,
  titleId,
  href,
  selectable,
  selected,
  onSelect,
  withFiller,
  withActions,
  hasActions,
  onOpenActions,
  selectLabel,
  actionsLabel,
}: DataTableRowProps) {
  return (
    <tr
      role="row"
      data-row
      data-href={href}
      data-selectable={selectable || undefined}
      data-selected={selected || undefined}
      data-actions={hasActions || undefined}
      onClick={href ? openRow : undefined}
    >
      {selectable && (
        <td role="cell" data-cell="select">
          <Checkbox
            size="small"
            id={`${titleId}-select`}
            checked={selected}
            onChange={(event) => onSelect(rowId, event.target.checked)}
            slotProps={{
              input: {
                'aria-label': selectLabel,
                'aria-labelledby': `${titleId}-select ${titleId}`,
              },
            }}
          />
        </td>
      )}
      {columns.map((column, index) => (
        <td
          key={column.id}
          role="cell"
          {...cellProps(column, index)}
          id={index === 0 ? titleId : undefined}
          onMouseEnter={showCutText}
        >
          {index === 0 && href ? (
            <Link href={href} color="inherit" underline="hover" data-row-link>
              {column.cell(row)}
            </Link>
          ) : (
            column.cell(row)
          )}
        </td>
      ))}
      {withFiller && <td aria-hidden data-cell="filler" />}
      {withActions && (
        <td role="cell" data-cell="actions">
          {hasActions && (
            <IconButton
              icon={<Ellipsis />}
              label={actionsLabel}
              size="small"
              id={`${titleId}-actions`}
              aria-labelledby={`${titleId}-actions ${titleId}`}
              aria-haspopup="menu"
              onClick={(event) => onOpenActions(row, event.currentTarget)}
            />
          )}
        </td>
      )}
    </tr>
  );
});
