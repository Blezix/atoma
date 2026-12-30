import type { ReactNode } from 'react';
import CardContent from '@mui/material/CardContent';
import CardHeader, { type CardHeaderProps } from '@mui/material/CardHeader';
import Skeleton from '@mui/material/Skeleton';
import { ContentSlot } from '../../utils/ContentSlot';
import { Slot } from '../../utils/Slot';

type HeaderProps = CardHeaderProps & { loading: boolean; actionSize: number };

export function Header({ loading, actionSize, ...props }: HeaderProps) {
  const { avatar, action, title, subheader } = props;

  return (
    <Slot
      loading={loading}
      skeleton={
        <CardHeader
          avatar={avatar != null && <Skeleton variant="circular" width={40} height={40} />}
          action={
            action != null && <Skeleton variant="rounded" width={actionSize} height={actionSize} />
          }
          title={title != null ? <Skeleton variant="text" width="45%" /> : undefined}
          subheader={subheader != null ? <Skeleton variant="text" width="30%" /> : undefined}
        />
      }
    >
      <CardHeader {...props} />
    </Slot>
  );
}

type ContentProps = {
  loading: boolean;
  skeleton?: ReactNode;
  /** Draws a line that separates the content from the header above. */
  divided: boolean;
  children: ReactNode;
};

export function Content({ loading, skeleton, divided, children }: ContentProps) {
  const sx = divided ? { borderTop: '1px solid', borderColor: 'divider' } : undefined;

  return (
    <CardContent sx={sx}>
      <ContentSlot loading={loading} skeleton={skeleton}>
        {children}
      </ContentSlot>
    </CardContent>
  );
}
