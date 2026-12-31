import type { SidebarGroup, SidebarLink, SidebarProps } from './Sidebar.types';

type Truthy<T> = Exclude<T, false | null | undefined>;
const present = <T>(value: T): value is Truthy<T> => Boolean(value);

type AnyItem = Truthy<SidebarGroup['items'][number]>;
export type VisibleItem =
  | Extract<AnyItem, { href: string }>
  | (Omit<Exclude<AnyItem, { href: string }>, 'items'> & { items: SidebarLink[] });
export type VisibleGroup = { label?: string; items: VisibleItem[] };

/** Drops falsy entries, then submenus and groups that are left empty. */
export function getVisibleGroups(groups: SidebarProps['groups']): VisibleGroup[] {
  return groups
    .filter(present)
    .map(({ label, items }) => ({
      label,
      items: items
        .filter(present)
        .map((item): VisibleItem =>
          item.items ? { ...item, items: item.items.filter(present) } : item,
        )
        .filter((item) => !item.items || item.items.length > 0),
    }))
    .filter((group) => group.items.length > 0);
}

const normalize = (path: string) => path.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/';

const covers = (base: string, path: string) =>
  path === base || (base !== '/' && path.startsWith(`${base}/`));

/** The link with the longest address that covers the path, so only one is highlighted. */
export function findActive(groups: VisibleGroup[], currentPath: string) {
  const path = normalize(currentPath);
  let active: { link: SidebarLink; exact: boolean } | undefined;
  let longest = 0;

  const links = groups.flatMap((group) =>
    group.items.flatMap((item): SidebarLink[] => (item.items ? item.items : [item])),
  );
  for (const link of links) {
    for (const address of [link.href, link.match]) {
      if (address === undefined) continue;
      const base = normalize(address);
      if (covers(base, path) && base.length > longest) {
        longest = base.length;
        active = { link, exact: normalize(link.href) === path };
      }
    }
  }
  return active;
}
