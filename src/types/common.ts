import type { ReactNode } from 'react';

export type OptionState = {
  selected: boolean;
  focused: boolean;
  disabled: boolean;
  index: number;
};

export type DataListProps<T> = {
  options: T[];

  getOptionLabel?: (item: T) => string;
  getOptionValue?: (item: T) => string | number;
  getOptionKey?: (item: T) => string | number;
  getOptionDisabled?: (item: T) => boolean;
  isOptionEqualToValue?: (option: T, value: T) => boolean;

  renderOption?: (item: T, state: OptionState) => ReactNode;

  value?: T | T[] | null;
  onChange?: (value: T | T[] | null) => void;

  loading?: boolean;
  error?: Error | null;
  emptyMessage?: ReactNode;
};
