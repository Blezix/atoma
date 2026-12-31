import type { DataTableColumn, DataTableColumnConfig } from './DataTable.types';

/** Fits a saved config to the current columns, which may have changed since it was saved. */
export function resolveColumns(
  columns: readonly DataTableColumn<unknown>[],
  config: DataTableColumnConfig | null | undefined,
): Required<DataTableColumnConfig> {
  const ids = columns.map((column) => column.id);
  const saved = (config?.order ?? []).filter((id) => ids.includes(id));
  // A column missing from the config is newer than it, so its own default applies.
  const isNew = (id: string) => (saved.length > 0 ? !saved.includes(id) : !config?.hidden);

  return {
    order: [...new Set([...ids.slice(0, 1), ...saved, ...ids])],
    hidden: columns
      .filter(
        ({ id, hideable, defaultHidden }, index) =>
          index > 0 &&
          hideable !== false &&
          (config?.hidden?.includes(id) || (defaultHidden && isNew(id))),
      )
      .map((column) => column.id),
    widths: config?.widths ?? {},
  };
}
