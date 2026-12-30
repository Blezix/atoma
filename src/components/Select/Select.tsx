'use client';

import { forwardRef, useId, useMemo, type KeyboardEvent, type MouseEvent } from 'react';
import type { ChipProps } from '@mui/material/Chip';
import useAutocomplete from '@mui/material/useAutocomplete';
import { Check, ChevronDown, X } from 'lucide-react';
import { useLoading } from '../../context/LoadingContext';
import { FieldLayout } from '../FieldLayout';
import { IconButton } from '../IconButton';
import { Adornment } from '../Input/Input.styles';
import { Empty, Listbox, Option, Panel, Popup, SelectField, Tag } from './Select.styles';
import type {
  SelectComponent,
  SelectOption,
  SelectOwnProps,
  SelectValue,
} from './Select.types';

// The public types tie these together. Here an option is opaque and read only through the getters.
type InnerProps = SelectOwnProps<SelectOption> & {
  options: readonly SelectOption[];
  getOptionValue?: (option: SelectOption) => SelectValue;
  getOptionLabel?: (option: SelectOption) => string;
  getOptionDisabled?: (option: SelectOption) => boolean;
  multiple?: boolean;
  clearable?: boolean;
  value: SelectValue | readonly SelectValue[] | null | undefined;
  onChange?: (value: unknown, option: unknown) => void;
};

const readValue = (option: SelectOption) => option.value;
const readLabel = (option: SelectOption) => option.label;
const readDisabled = (option: SelectOption) => !!option.disabled;
const showAll = (values: SelectValue[]) => values;
const popupModifiers = [{ name: 'offset', options: { offset: [0, 6] } }];

const SelectInner = forwardRef<HTMLInputElement, InnerProps>(function Select(
  {
    options,
    getOptionValue = readValue,
    getOptionLabel = readLabel,
    getOptionDisabled = readDisabled,
    renderOption,
    multiple = false,
    clearable = false,
    searchable = false,
    value,
    onChange,
    label,
    hint,
    error,
    size = 'medium',
    loading: loadingProp,
    emptyLabel = 'No options',
    clearLabel = 'Clear',
    id: idProp,
    name,
    placeholder,
    required,
    disabled = false,
    onBlur,
    onFocus,
    className,
    style,
    sx,
    ...rest
  },
  ref,
) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;

  // The list works on plain values, so new option objects on every render do not reset it.
  const optionByValue = useMemo(
    () => new Map(options.map((option) => [getOptionValue(option), option])),
    [options, getOptionValue],
  );
  const optionValues = useMemo(() => [...optionByValue.keys()], [optionByValue]);
  // Forms may start from `[undefined]`, which must not count as a choice.
  const selected = useMemo(
    () => (Array.isArray(value) ? value : [value]).filter((item) => item != null) as SelectValue[],
    [value],
  );
  const single = selected.length > 0 && optionByValue.has(selected[0]) ? selected[0] : null;
  const hasValue = multiple ? selected.length > 0 : single !== null;

  const labelOf = (item: SelectValue) => {
    const option = optionByValue.get(item);
    return option === undefined ? String(item) : getOptionLabel(option);
  };
  const isDisabled = (item: SelectValue) => {
    const option = optionByValue.get(item);
    return option !== undefined && getOptionDisabled(option);
  };

  const {
    getRootProps,
    getInputProps,
    getItemProps,
    getClearProps,
    getPopupIndicatorProps,
    getListboxProps,
    getOptionProps,
    groupedOptions,
    popupOpen,
    anchorEl,
    setAnchorEl,
  } = useAutocomplete<SelectValue, boolean, boolean, false>({
    id,
    componentName: 'Select',
    options: optionValues,
    value: multiple ? selected : single,
    multiple,
    disabled,
    disableClearable: !clearable,
    disableCloseOnSelect: multiple,
    selectOnFocus: searchable,
    // Enter picks the first match instead of submitting the form.
    autoHighlight: searchable,
    filterOptions: searchable ? undefined : showAll,
    getOptionLabel: labelOf,
    getOptionKey: (item) => item,
    getOptionDisabled: isDisabled,
    onChange: (_event, next) => {
      if (Array.isArray(next)) {
        onChange?.(
          next,
          next.map((item) => optionByValue.get(item)).filter((option) => option !== undefined),
        );
      } else {
        onChange?.(next, next === null ? null : optionByValue.get(next));
      }
    },
  });

  const togglePopup = (event: MouseEvent | KeyboardEvent) =>
    getPopupIndicatorProps().onClick?.(event as MouseEvent<HTMLButtonElement>);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (searchable || disabled || (event.target as HTMLElement).id !== id) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // Without typing the field acts as a button: both keys open the list and pick an option.
    event.preventDefault();
    if (popupOpen) event.key = 'Enter';
    else togglePopup(event);
  };

  const showClear = clearable && hasValue && !disabled;
  const inputProps = getInputProps();

  return (
    <>
      <FieldLayout {...{ id, label, hint, error, required, loading, className, style, sx }}>
        {(messageId) => (
          <div {...getRootProps({ onKeyDown: handleKeyDown })}>
            <SelectField
              ref={setAnchorEl}
              id={id}
              inputRef={ref}
              disabled={disabled}
              error={!!error}
              onBlur={onBlur}
              onFocus={onFocus}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget && event.button === 0 && !disabled) {
                  togglePopup(event);
                }
              }}
              data-size={size}
              data-open={popupOpen || undefined}
              data-searchable={searchable || undefined}
              data-multiple={multiple || undefined}
              data-clearable={showClear || undefined}
              startAdornment={
                multiple &&
                selected.map((item, index) => {
                  const { key, onDelete, ...itemProps } = getItemProps({
                    index,
                  }) as unknown as ChipProps & { key: number };
                  return (
                    <Tag
                      key={key}
                      {...itemProps}
                      label={labelOf(item)}
                      disabled={disabled}
                      onDelete={disabled ? undefined : onDelete}
                      deleteIcon={<X />}
                    />
                  );
                })
              }
              endAdornment={
                <Adornment data-side="end" style={{ paddingRight: 0 }}>
                  {showClear && (
                    <IconButton
                      icon={<X />}
                      label={clearLabel}
                      size="small"
                      onClick={getClearProps().onClick}
                    />
                  )}
                  <ChevronDown className="atoma-chevron" />
                </Adornment>
              }
              // Older MUI 9 ignores events and refs passed through `slotProps.input`.
              inputProps={{
                'aria-describedby': messageId,
                ...rest,
                ...inputProps,
                placeholder: multiple && hasValue ? undefined : placeholder,
                readOnly: !searchable,
                'aria-autocomplete': searchable ? 'list' : 'none',
                'aria-required': required,
                required: required && !hasValue,
                onMouseDown: searchable
                  ? inputProps.onMouseDown
                  : (event: MouseEvent) => {
                      if (event.button === 0 && !disabled) togglePopup(event);
                    },
              }}
            />
            {name &&
              (multiple ? selected : selected.slice(0, 1)).map((item) => (
                <input key={item} type="hidden" name={name} value={item} disabled={disabled} />
              ))}
          </div>
        )}
      </FieldLayout>
      {anchorEl && (
        <Popup
          open={popupOpen && !loading}
          anchorEl={anchorEl}
          role="presentation"
          placement="bottom-start"
          modifiers={popupModifiers}
          style={{
            minWidth: anchorEl.offsetWidth,
            maxWidth: Math.max(anchorEl.offsetWidth, 420),
          }}
        >
          <Panel>
            {groupedOptions.length > 0 ? (
              <Listbox {...getListboxProps()}>
                {(groupedOptions as SelectValue[]).map((item, index) => {
                  const { key, onClick, ...optionProps } = getOptionProps({ option: item, index });
                  const isSelected = !!optionProps['aria-selected'];
                  const option = optionByValue.get(item);
                  return (
                    <Option
                      key={key}
                      {...optionProps}
                      onClick={isDisabled(item) ? undefined : onClick}
                    >
                      {renderOption && option
                        ? renderOption(option, { selected: isSelected })
                        : labelOf(item)}
                      {isSelected && <Check className="atoma-check" />}
                    </Option>
                  );
                })}
              </Listbox>
            ) : (
              <Empty role="status">{emptyLabel}</Empty>
            )}
          </Panel>
        </Popup>
      )}
    </>
  );
});

export const Select = SelectInner as unknown as SelectComponent;
