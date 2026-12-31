'use client';

import { forwardRef, useCallback, useState } from 'react';
import { Menu } from 'lucide-react';
import { IconButton } from '../IconButton';
import { Sidebar } from '../Sidebar';
import { Bar, Column, End, Main, MenuButton, Root, Start } from './AppLayout.styles';
import type { AppLayoutProps } from './AppLayout.types';

export const AppLayout = forwardRef<HTMLDivElement, AppLayoutProps>(function AppLayout(
  { sidebar, topbar = {}, children, ...rest },
  ref,
) {
  const { defaultCollapsed = false, onCollapsedChange, ...sidebarProps } = sidebar;
  const { start, end, menuLabel = 'Open menu' } = topbar;
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return (
    <Root {...rest} ref={ref}>
      <Sidebar
        {...sidebarProps}
        collapsed={collapsed}
        onCollapsedChange={(next) => {
          setCollapsed(next);
          onCollapsedChange?.(next);
        }}
        open={open}
        onClose={close}
      />
      <Column>
        <Bar>
          <MenuButton>
            <IconButton
              icon={<Menu />}
              label={menuLabel}
              loading={false}
              aria-expanded={open}
              onClick={() => setOpen(true)}
            />
          </MenuButton>
          <Start>{start}</Start>
          <End>{end}</End>
        </Bar>
        <Main>{children}</Main>
      </Column>
    </Root>
  );
});
