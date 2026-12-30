import type { SxProps, Theme } from '@mui/material/styles';
import type { ComponentPropsWithoutRef, ReactNode, RefAttributes } from 'react';

export type SelectValue = string | number;

export type SelectOption<V extends SelectValue = SelectValue> = {
  value: V;
  label: string;
  disabled?: boolean;
};

export type SelectOwnProps<T> = {
  /** Shown above the field. A field without it needs an `aria-label`. */
  label?: ReactNode;
  hint?: ReactNode;
  /** Error message. Marks the field as invalid and replaces the hint. */
  error?: string;
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  /** Lets the user type to filter the options. */
  searchable?: boolean;
  /** Replaces the content of an option in the list. */
  renderOption?: (option: T, state: { selected: boolean }) => ReactNode;
  /** Shown when there is nothing to choose from. */
  emptyLabel?: string;
  /** Label of the button that `clearable` adds. */
  clearLabel?: string;
  /** Applied to the wrapper, like `className` and `style`. */
  sx?: SxProps<Theme>;
} & Pick<
  ComponentPropsWithoutRef<'input'>,
  | 'aria-label'
  | 'autoFocus'
  | 'className'
  | 'disabled'
  | 'id'
  | 'name'
  | 'onBlur'
  | 'onFocus'
  | 'placeholder'
  | 'required'
  | 'style'
>;

/** `null` reaches `onChange` only when the field is `clearable`. */
type SelectValueProps<T, V> =
  | {
      multiple: true;
      clearable?: boolean;
      value: readonly V[] | null | undefined;
      onChange?: (value: V[], options: T[]) => void;
    }
  | {
      multiple?: false;
      clearable: true;
      value: V | null | undefined;
      onChange?: (value: V | null, option: T | null) => void;
    }
  | {
      multiple?: false;
      clearable?: false;
      value: V | null | undefined;
      onChange?: (value: V, option: T) => void;
    };

export type SelectProps<V extends SelectValue = SelectValue> = SelectOwnProps<SelectOption<V>> &
  SelectValueProps<SelectOption<V>, V> & {
    options: readonly SelectOption<V>[];
    getOptionValue?: undefined;
    getOptionLabel?: undefined;
    getOptionDisabled?: undefined;
  };

export type SelectObjectProps<T, V extends SelectValue = SelectValue> = SelectOwnProps<T> &
  SelectValueProps<T, V> & {
    options: readonly T[];
    getOptionValue: (option: T) => V;
    getOptionLabel: (option: T) => string;
    getOptionDisabled?: (option: T) => boolean;
  };

export type SelectComponent = {
  <V extends SelectValue>(props: SelectProps<V> & RefAttributes<HTMLInputElement>): ReactNode;
  <T, V extends SelectValue>(
    props: SelectObjectProps<T, V> & RefAttributes<HTMLInputElement>,
  ): ReactNode;
};
