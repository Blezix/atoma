import type { SxProps, Theme } from '@mui/material/styles';
import type { ComponentPropsWithoutRef, ReactNode, RefAttributes } from 'react';

type Falsy = false | null | undefined;

export type DataTableRowId = string | number;

export type DataTableColumn<T> = {
  /** Identifies the column, also in `sort`. */
  id: string;
  /** Also shown next to the value when a row becomes a card. */
  header: string;
  cell: (row: T) => ReactNode;
  /** Turns the header into a button. The sorting itself is up to you. */
  sortable?: boolean;
  /** Numbers read best aligned to the right. */
  align?: 'left' | 'center' | 'right';
  /** Longer text is cut. Pixels, or any CSS width. */
  width?: number | string;
  /** `false` leaves the column out of the cards. */
  phone?: boolean;
  /** `false` keeps the column in the table. The first one always stays. */
  hideable?: boolean;
  /** Hidden until the user turns it on. */
  defaultHidden?: boolean;
};

/** Column ids and widths in pixels. Safe to save: columns added or removed later are fine. */
export type DataTableColumnConfig = {
  order?: string[];
  hidden?: string[];
  widths?: Record<string, number>;
};

export type DataTableSort = {
  id: string;
  desc: boolean;
};

export type DataTableAction = {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
};

export type DataTableOwnProps<T, Id extends DataTableRowId> = {
  rows: readonly T[];
  getRowId: (row: T) => Id;
  /**
   * The first column is the title of a card. Define the list outside the component or with
   * `useMemo`: a new one redraws every row, for example when one of them is selected.
   */
  columns: readonly DataTableColumn<T>[];
  /** The layout chosen by the user. Without it the columns look as defined. */
  columnConfig?: DataTableColumnConfig | null;
  /** Adds the list of columns and resizing. Called with the whole layout after every change. */
  onColumnConfigChange?: (config: Required<DataTableColumnConfig>) => void;
  /** Name of the table for screen readers. */
  label: string;
  sort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort) => void;
  /** May include rows from other pages. */
  selected?: readonly Id[];
  /** Adds the checkboxes. */
  onSelectedChange?: (selected: Id[]) => void;
  /** Makes the first column a link and the whole row clickable. */
  rowHref?: (row: T) => string | Falsy;
  /** Items of the menu at the end of a row. Falsy ones are skipped, no items means no menu. */
  rowActions?: (row: T) => (DataTableAction | Falsy)[];
  /** Search, filters and buttons above the table. */
  toolbar?: ReactNode;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  /** Shows a skeleton. If there are rows already, they stay and fade instead. */
  loading?: boolean;
  selectLabel?: string;
  selectAllLabel?: string;
  actionsLabel?: string;
  columnsLabel?: string;
  searchColumnsLabel?: string;
  resetColumnsLabel?: string;
  moveColumnLabel?: string;
  resizeColumnLabel?: string;
  /** Comes from the MUI language pack by default. */
  pageSizeLabel?: ReactNode;
  sx?: SxProps<Theme>;
};

/** All of it or nothing. Pages count from 1. */
export type DataTablePaging =
  | {
      total: number;
      page: number;
      pageSize: number;
      /** Adds the choice of rows per page. `onPageChange` has to save its second argument then. */
      pageSizeOptions?: readonly number[];
      /** A new page size comes with the page that holds the first visible row. */
      onPageChange: (page: number, pageSize: number) => void;
    }
  | {
      total?: undefined;
      page?: undefined;
      pageSize?: undefined;
      pageSizeOptions?: undefined;
      onPageChange?: undefined;
    };

export type DataTableProps<T, Id extends DataTableRowId = DataTableRowId> = Omit<
  ComponentPropsWithoutRef<'div'>,
  keyof DataTableOwnProps<T, Id> | keyof DataTablePaging | 'children'
> &
  DataTableOwnProps<T, Id> &
  DataTablePaging;

export type DataTableComponent = <T, Id extends DataTableRowId>(
  props: DataTableProps<T, Id> & RefAttributes<HTMLDivElement>,
) => ReactNode;
