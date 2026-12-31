'use client';

import { useId, useState, type ReactElement, type ReactNode } from 'react';
import Skeleton from '@mui/material/Skeleton';
import Tooltip from '@mui/material/Tooltip';
import { ChevronRight } from 'lucide-react';
import { showCutText } from '../../utils/showCutText';
import { Body, BodyInner } from '../CollapsibleCard/CollapsibleCard.styles';
import { findActive, getVisibleGroups, type VisibleItem } from './items';
import {
  Badge,
  Fading,
  Group,
  GroupLabel,
  List,
  Nav,
  Row,
  RowIcon,
  Submenu,
} from './Sidebar.styles';
import type { SidebarLink, SidebarProps } from './Sidebar.types';

type Active = ReturnType<typeof findActive>;

/** Collapsed, the name of an item is only in its tooltip. */
export function CollapsedTooltip({ title, children }: { title: string; children: ReactElement }) {
  return (
    <Tooltip title={title} placement="right" disableInteractive>
      {children}
    </Tooltip>
  );
}

type LinkRowProps = {
  link: SidebarLink;
  icon?: ReactNode;
  active: Active;
  collapsed?: boolean;
  onNavigate?: () => void;
};

function LinkRow({ link, icon, active, collapsed, onNavigate }: LinkRowProps) {
  const isActive = active?.link === link;

  return (
    <CollapsedTooltip title={collapsed ? link.label : ''}>
      {/* The tooltip would replace the name, and with it the badge. */}
      <Row
        href={link.href}
        disableRipple
        aria-label={undefined}
        aria-current={isActive ? (active?.exact ? 'page' : 'true') : undefined}
        data-active={isActive || undefined}
        data-sub={icon === undefined || undefined}
        onClick={onNavigate}
      >
        {icon !== undefined && <RowIcon>{icon}</RowIcon>}
        <Fading onMouseEnter={showCutText}>{link.label}</Fading>
        {link.badge != null && <Badge>{link.badge}</Badge>}
      </Row>
    </CollapsedTooltip>
  );
}

type ParentRowProps = {
  item: Extract<VisibleItem, { items: SidebarLink[] }>;
  active: Active;
  collapsed: boolean;
  onNavigate?: () => void;
};

function ParentRow({ item, active, collapsed, onNavigate }: ParentRowProps) {
  const id = useId();
  const hasActive = active !== undefined && item.items.includes(active.link);
  // Open around the current page until someone decides otherwise.
  const [chosen, setChosen] = useState<boolean>();
  const open = !collapsed && (chosen ?? hasActive);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const popupOpen = collapsed && anchor !== null;

  const links = (onClick?: () => void) => (
    <List aria-label={item.label}>
      {item.items.map((link) => (
        <li key={link.href}>
          <LinkRow link={link} active={active} onNavigate={onClick} />
        </li>
      ))}
    </List>
  );

  return (
    <>
      <CollapsedTooltip title={collapsed && !popupOpen ? item.label : ''}>
        <Row
          disableRipple
          aria-label={undefined}
          aria-expanded={collapsed ? popupOpen : open}
          aria-controls={collapsed ? undefined : id}
          data-active={(hasActive && !open) || undefined}
          data-parent={(hasActive && open) || undefined}
          onClick={(event) => {
            if (collapsed) setAnchor(event.currentTarget);
            else setChosen(!open);
          }}
        >
          <RowIcon>{item.icon}</RowIcon>
          <Fading onMouseEnter={showCutText}>{item.label}</Fading>
          <ChevronRight className="atoma-chevron" size={16} aria-hidden />
        </Row>
      </CollapsedTooltip>
      <Body id={id} data-open={open}>
        <BodyInner>{links(onNavigate)}</BodyInner>
      </Body>
      <Submenu
        open={popupOpen}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <GroupLabel>{item.label}</GroupLabel>
        {links(() => {
          setAnchor(null);
          onNavigate?.();
        })}
      </Submenu>
    </>
  );
}

const skeletonWidths = ['55%', '70%', '45%', '60%', '50%', '65%'];

type SidebarNavProps = Pick<SidebarProps, 'groups' | 'path'> & {
  label: string;
  collapsed: boolean;
  loading: boolean;
  onNavigate?: () => void;
};

export function SidebarNav({
  groups,
  path,
  label,
  collapsed,
  loading,
  onNavigate,
}: SidebarNavProps) {
  const id = useId();
  const visible = getVisibleGroups(groups);
  const active = findActive(visible, path);

  if (loading) {
    return (
      <Nav aria-label={label} aria-busy>
        {skeletonWidths.map((width) => (
          <Row key={width} component="div" tabIndex={-1} aria-hidden sx={{ pointerEvents: 'none' }}>
            <Skeleton variant="rounded" width={18} height={18} sx={{ flexShrink: 0 }} />
            <Skeleton variant="rounded" width={width} height={12} />
          </Row>
        ))}
      </Nav>
    );
  }

  return (
    <Nav aria-label={label}>
      {visible.map((group, index) => (
        <Group key={group.label ?? index}>
          {group.label !== undefined && (
            <GroupLabel>
              <Fading id={`${id}-${index}`}>{group.label}</Fading>
            </GroupLabel>
          )}
          <List aria-labelledby={group.label !== undefined ? `${id}-${index}` : undefined}>
            {group.items.map((item) => (
              <li key={item.href ?? item.label}>
                {item.items ? (
                  <ParentRow
                    item={item}
                    active={active}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                ) : (
                  <LinkRow
                    link={item}
                    icon={item.icon}
                    active={active}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                )}
              </li>
            ))}
          </List>
        </Group>
      ))}
    </Nav>
  );
}
