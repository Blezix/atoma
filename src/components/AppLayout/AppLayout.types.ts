import type { SxProps, Theme } from '@mui/material/styles';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { SidebarProps } from '../Sidebar';

export type AppLayoutSidebar = Omit<SidebarProps, 'open' | 'onClose' | 'collapsed'> & {
  /** Read it from a cookie on the server and the menu does not jump when the page loads. */
  defaultCollapsed?: boolean;
};

export type AppLayoutTopbar = {
  /** Gets narrower when there is little room, such as a search field or a page name. */
  start?: ReactNode;
  /** Keeps its size, so this is the place for buttons. */
  end?: ReactNode;
  /** Name of the button that opens the menu on small screens. */
  menuLabel?: string;
};

export type AppLayoutOwnProps = {
  /** `Sidebar` props. The layout opens, closes and collapses it on its own. */
  sidebar: AppLayoutSidebar;
  topbar?: AppLayoutTopbar;
  /** The page. */
  children?: ReactNode;
  sx?: SxProps<Theme>;
};

export type AppLayoutProps = Omit<ComponentPropsWithoutRef<'div'>, keyof AppLayoutOwnProps> &
  AppLayoutOwnProps;
