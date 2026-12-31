'use client';

import { forwardRef, useEffect } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useLoading } from '../../context/LoadingContext';
import { IconButton } from '../IconButton';
import { CollapsedTooltip, SidebarNav } from './SidebarNav';
import { Bottom, Fading, Header, MobileDrawer, Panel, Root, Row, RowIcon } from './Sidebar.styles';
import type { SidebarProps, SidebarSlot } from './Sidebar.types';

const renderSlot = (slot: SidebarSlot, collapsed: boolean) =>
  typeof slot === 'function' ? slot(collapsed) : slot;

export const Sidebar = forwardRef<HTMLDivElement, SidebarProps>(function Sidebar(
  {
    groups,
    path,
    header,
    footer,
    collapsed = false,
    onCollapsedChange,
    open = false,
    onClose,
    loading: loadingProp,
    label = 'Main menu',
    collapseLabel = 'Collapse menu',
    expandLabel = 'Expand menu',
    closeLabel = 'Close menu',
    ...rest
  },
  ref,
) {
  const ctxLoading = useLoading();
  const loading = loadingProp ?? ctxLoading ?? false;
  const nav = { groups, path, label, loading };
  const toggleLabel = collapsed ? expandLabel : collapseLabel;

  // A phone turned sideways can become a wide screen, where an open menu would only block the page.
  const wide = useMediaQuery(useTheme().breakpoints.up('md'));
  useEffect(() => {
    if (wide && open) onClose?.();
  }, [wide, open, onClose]);

  return (
    <>
      <Root {...rest} ref={ref} data-collapsed={collapsed || undefined}>
        <Panel>
          {header != null && (
            <Header>
              <div className="atoma-sidebar-slot">{renderSlot(header, collapsed)}</div>
            </Header>
          )}
          <SidebarNav {...nav} collapsed={collapsed} />
          {onCollapsedChange && (
            <Bottom>
              <CollapsedTooltip title={collapsed ? toggleLabel : ''}>
                <Row
                  disableRipple
                  aria-label={toggleLabel}
                  onClick={() => onCollapsedChange(!collapsed)}
                >
                  <RowIcon>{collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}</RowIcon>
                  <Fading>{collapseLabel}</Fading>
                </Row>
              </CollapsedTooltip>
            </Bottom>
          )}
          {footer != null && <Bottom>{renderSlot(footer, collapsed)}</Bottom>}
        </Panel>
      </Root>
      <MobileDrawer
        open={open}
        onClose={() => onClose?.()}
        slotProps={{ paper: { role: 'dialog', 'aria-modal': true, 'aria-label': label } }}
      >
        <Header>
          <div className="atoma-sidebar-slot">{renderSlot(header, false)}</div>
          <IconButton
            icon={<X />}
            label={closeLabel}
            size="small"
            loading={false}
            onClick={() => onClose?.()}
          />
        </Header>
        <SidebarNav {...nav} collapsed={false} onNavigate={onClose} />
        {footer != null && <Bottom>{renderSlot(footer, false)}</Bottom>}
      </MobileDrawer>
    </>
  );
});
