'use client';

import { forwardRef, useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useLoading } from '../../context/LoadingContext';
import { FieldLayout } from '../FieldLayout';
import { IconButton } from '../IconButton';
import { Adornment, Field } from './Input.styles';
import type { InputProps } from './Input.types';

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    hint,
    error,
    start,
    end,
    size = 'medium',
    multiline = false,
    rows = 3,
    loading: loadingProp,
    showPasswordLabel = 'Show password',
    hidePasswordLabel = 'Hide password',
    id: idProp,
    type = 'text',
    required,
    disabled,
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
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === 'password' && !multiline;

  return (
    <FieldLayout {...{ id, label, hint, error, required, loading, className, style, sx }}>
      {(messageId) => (
        <Field
          id={id}
          inputRef={ref}
          type={isPassword && passwordVisible ? 'text' : type}
          multiline={multiline}
          minRows={multiline ? rows : undefined}
          disabled={disabled}
          error={!!error}
          data-size={size}
          startAdornment={start && <Adornment data-side="start">{start}</Adornment>}
          endAdornment={
            (end || isPassword) && (
              <Adornment data-side="end">
                {end}
                {isPassword && (
                  <IconButton
                    icon={passwordVisible ? <EyeOff /> : <Eye />}
                    label={passwordVisible ? hidePasswordLabel : showPasswordLabel}
                    size="small"
                    disabled={disabled}
                    // Keeps the focus in the field, so toggling does not count as leaving it.
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => setPasswordVisible((visible) => !visible)}
                  />
                )}
              </Adornment>
            )
          }
          // Older MUI 9 ignores events and refs passed through `slotProps.input`.
          inputProps={{ 'aria-describedby': messageId, ...rest, required }}
        />
      )}
    </FieldLayout>
  );
});
