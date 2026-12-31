import type { Notification, NotifyColor, NotifyFunction } from './Notify.types';

export const CLOSE_MS = 160;

let items: Notification[] = [];
let lastId = 0;
const listeners = new Set<() => void>();

function setItems(next: Notification[]) {
  items = next;
  listeners.forEach((listener) => listener());
}

const none: Notification[] = [];

export const store = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  get: () => items,
  getOnServer: () => none,
};

const create =
  (color: NotifyColor): NotifyFunction =>
  (message, options) => {
    // The server shares this module between requests, so one user would see messages of another.
    if (typeof window === 'undefined') return 0;

    // Two undo buttons can look the same and undo different things, so those never merge.
    const same = items.find(
      (item) =>
        !item.closing &&
        !item.action &&
        !options?.action &&
        item.color === color &&
        item.message === message &&
        item.description === options?.description,
    );
    if (same) {
      setItems(
        items.map((item) =>
          item === same ? { ...item, ...options, repeats: item.repeats + 1 } : item,
        ),
      );
      return same.id;
    }

    lastId += 1;
    setItems([...items, { ...options, id: lastId, color, message, repeats: 0, closing: false }]);
    return lastId;
  };

function close(id?: number) {
  const closed = items.filter((item) => !item.closing && (id === undefined || item.id === id));
  if (closed.length === 0) return;
  setItems(items.map((item) => (closed.includes(item) ? { ...item, closing: true } : item)));

  const ids = closed.map((item) => item.id);
  setTimeout(() => setItems(items.filter((item) => !ids.includes(item.id))), CLOSE_MS);
}

/** Works anywhere in the browser, also outside components. `AtomaProvider` shows the messages. */
export const notify = {
  success: create('success'),
  error: create('error'),
  warning: create('warning'),
  info: create('info'),
  /** Closes one notification, or all of them without an id. */
  close,
};
