import type { SxProps, Theme } from '@mui/material/styles';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

type Falsy = false | null | undefined;

export type SidebarLink = {
  label: string;
  /** Also highlighted on the pages below it: `/client` on `/client/12`. `/` only on itself. */
  href: string;
  /** Another path that highlights this link, for pages with a different address. */
  match?: string;
  /** Such as the number of new items. */
  badge?: ReactNode;
};

export type SidebarItem =
  | (SidebarLink & { icon: ReactNode; items?: undefined })
  | {
      label: string;
      icon: ReactNode;
      /** A submenu, one level deep. */
      items: (SidebarLink | Falsy)[];
      href?: undefined;
    };

export type SidebarGroup = {
  label?: string;
  /** Falsy entries are skipped, so a permission check can go inline: `canSee && { ... }`. */
  items: (SidebarItem | Falsy)[];
};

/** The function form knows if there is only room for an icon. The phone menu is never collapsed. */
export type SidebarSlot = ReactNode | ((collapsed: boolean) => ReactNode);

export type SidebarOwnProps = {
  /** A group without items is not shown. */
  groups: (SidebarGroup | Falsy)[];
  /** The current path from your router. */
  path: string;
  header?: SidebarSlot;
  footer?: SidebarSlot;
  /** Shows only icons. Does not apply on small screens. */
  collapsed?: boolean;
  /** Adds the button that collapses the menu. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Small screens only, where the menu slides in over the page. */
  open?: boolean;
  onClose?: () => void;
  /** Shows a skeleton of the items, such as while permissions load. */
  loading?: boolean;
  /** Name of the menu for screen readers. */
  label?: string;
  collapseLabel?: string;
  expandLabel?: string;
  closeLabel?: string;
  sx?: SxProps<Theme>;
};

export type SidebarProps = Omit<ComponentPropsWithoutRef<'div'>, keyof SidebarOwnProps | 'children'> &
  SidebarOwnProps;
