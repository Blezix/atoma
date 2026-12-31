'use client';

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
} from 'react';
import Portal from '@mui/material/Portal';
import { useTheme } from '@mui/material/styles';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { notify, store } from './notify';
import {
  Description,
  Item,
  Message,
  Paper,
  Region,
  Text,
  TimeLeft,
} from './Notify.styles';
import type { Notification } from './Notify.types';

const MAX_VISIBLE = 3;
const TICK_MS = 100;
const DURATION_MS = 5000;
const ERROR_DURATION_MS = 10000;

const icons = { success: CircleCheck, error: CircleAlert, warning: TriangleAlert, info: Info };

// Someone is reading or using a notification, or cannot see the page at all.
const isPaused = () =>
  document.hidden ||
  document.querySelector('[data-notification]:hover') !== null ||
  Boolean(document.activeElement?.closest('[data-notification]'));

function Countdown({ id, duration }: { id: number; duration: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // One animation for the whole time: moving the bar on every tick makes it stutter.
    const bar = ref.current?.animate?.(
      { transform: ['scaleX(1)', 'scaleX(0)'] },
      { duration, fill: 'forwards' },
    );
    let left = duration;
    let running = true;
    let last = Date.now();

    const timer = setInterval(() => {
      const now = Date.now();
      if (running) left -= now - last;
      last = now;

      const paused = isPaused();
      if (running && paused) bar?.pause();
      if (bar && !running && !paused && left > 0) {
        // `play` starts a finished animation over, so put the bar back where the time is.
        bar.currentTime = duration - left;
        bar.play();
      }
      running = !paused;
      if (running && left <= 0) notify.close(id);
    }, TICK_MS);

    return () => {
      clearInterval(timer);
      bar?.cancel();
    };
  }, [id, duration]);

  return <TimeLeft ref={ref} aria-hidden />;
}

type NotificationItemProps = { item: Notification; onClose: (id: number) => void };

function NotificationItem({ item, onClose }: NotificationItemProps) {
  const { id, color, message, description, action, closing, repeats } = item;
  const { duration = color === 'error' ? ERROR_DURATION_MS : DURATION_MS } = item;
  // A MUI language pack passed in `theme` translates this one too.
  const closeLabel = useTheme().components?.MuiAlert?.defaultProps?.closeText ?? 'Close';
  const Icon = icons[color];

  return (
    <Item data-notification={id}>
      <Paper
        data-closing={closing || undefined}
        inert={closing}
        style={{ '--notify-color': `var(--atoma-palette-${color}-text)` } as CSSProperties}
      >
        <Icon size={16} aria-hidden />
        <Text>
          <Message>{message}</Message>
          {description != null && <Description>{description}</Description>}
        </Text>
        {action && (
          <Button
            size="small"
            onClick={() => {
              onClose(id);
              action.onClick();
            }}
          >
            {action.label}
          </Button>
        )}
        <IconButton icon={<X />} label={closeLabel} size="small" onClick={() => onClose(id)} />
        {duration !== null && Number.isFinite(duration) && !closing && (
          <Countdown key={repeats} id={id} duration={duration} />
        )}
      </Paper>
    </Item>
  );
}

// A mouse click must not take the focus away from the field someone is filling in, also in a modal.
const keepFocus = (event: MouseEvent) => {
  if ((event.target as Element).closest('button')) event.preventDefault();
};

function NotificationList() {
  const items = useSyncExternalStore(store.subscribe, store.get, store.getOnServer);
  const visible = items.slice(0, MAX_VISIBLE);
  const regionRef = useRef<HTMLDivElement>(null);
  const offsets = useRef(new Map<string, number>());
  const focusedBefore = useRef<HTMLElement>(null);

  // An open modal hides the rest of the page from screen readers, but "Could not save" must be read.
  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const show = () => region.removeAttribute('aria-hidden');
    show();
    const observer = new MutationObserver(show);
    observer.observe(region, { attributes: true, attributeFilter: ['aria-hidden'] });
    return () => observer.disconnect();
  }, []);

  // When one comes or goes, the others slide to their new place instead of jumping.
  useLayoutEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const next = new Map<string, number>();
    for (const element of region.querySelectorAll<HTMLElement>('[data-notification]')) {
      const id = element.dataset.notification!;
      const fromBottom = region.offsetHeight - element.offsetTop;
      const moved = fromBottom - (offsets.current.get(id) ?? fromBottom);
      next.set(id, fromBottom);
      if (moved && !reduced) {
        element.animate?.(
          { transform: [`translateY(${moved}px)`, 'translateY(0)'] },
          { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)', composite: 'add' },
        );
      }
    }
    offsets.current = next;
  }, [items]);

  const handleFocus = ({ relatedTarget, currentTarget }: FocusEvent) => {
    if (relatedTarget instanceof HTMLElement && !currentTarget.contains(relatedTarget)) {
      focusedBefore.current = relatedTarget;
    }
  };

  const handleClose = (id: number) => {
    // The focused button is about to disappear, which would send keyboard users to the page top.
    if (regionRef.current?.contains(document.activeElement)) {
      focusedBefore.current?.focus({ preventScroll: true });
    }
    notify.close(id);
  };

  return (
    <Region ref={regionRef} aria-live="polite" onFocus={handleFocus} onMouseDown={keepFocus}>
      {visible.map((item) => (
        <NotificationItem key={item.id} item={item} onClose={handleClose} />
      ))}
    </Region>
  );
}

/** Rendered once by `AtomaProvider`. */
export function Notifications() {
  return (
    <Portal>
      <NotificationList />
    </Portal>
  );
}
