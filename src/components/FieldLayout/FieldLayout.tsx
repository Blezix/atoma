import type { CSSProperties, ReactNode } from 'react';
import type { SxProps, Theme } from '@mui/material/styles';
import { FieldBox, Label, Message, RequiredMark, Skeleton, Wrapper } from './FieldLayout.styles';

type FieldLayoutProps = {
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  loading: boolean;
  className?: string;
  style?: CSSProperties;
  sx?: SxProps<Theme>;
  /** Receives the id of the hint or error for `aria-describedby`. */
  children: (messageId: string | undefined) => ReactNode;
};

/** Label, message and skeleton shared by the form fields. Not exported from the package. */
export function FieldLayout({
  id,
  label,
  hint,
  error,
  required,
  loading,
  className,
  style,
  sx,
  children,
}: FieldLayoutProps) {
  const message = error || hint;
  const messageId = message ? `${id}-message` : undefined;

  return (
    <Wrapper className={className} style={style} sx={sx} aria-busy={loading || undefined}>
      {label && (
        <Label id={`${id}-label`} htmlFor={id}>
          {label}
          {required && <RequiredMark aria-hidden>*</RequiredMark>}
        </Label>
      )}
      {/* While loading the field is only hidden, so it keeps its size and an uncontrolled value. */}
      <FieldBox data-loading={loading || undefined}>
        {children(messageId)}
        {loading && <Skeleton variant="rounded" />}
      </FieldBox>
      {message && (
        <Message id={messageId} data-error={!!error || undefined}>
          {message}
        </Message>
      )}
    </Wrapper>
  );
}
