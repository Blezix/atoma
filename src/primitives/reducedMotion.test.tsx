import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useReducedMotion } from '../hooks';
import { AtomaProvider } from '../theme';
import { AnimateHeight, FadeIn, ScaleIn, SlideIn } from '.';

function Hook() {
  return <p>{useReducedMotion() ? 'reduced' : 'full'}</p>;
}

const page = (
  <AtomaProvider>
    <FadeIn>Fade</FadeIn>
    <SlideIn>Slide</SlideIn>
    <ScaleIn>Scale</ScaleIn>
    <AnimateHeight open>Height</AnimateHeight>
    <Hook />
  </AtomaProvider>
);

it('hydrates and shows the content when the system asks for reduced motion', async () => {
  // Framer Motion reads the setting once and then listens, also while this test plays the server.
  let reduced = false;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    get matches() {
      return reduced && media.includes('reduced-motion');
    },
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    addListener: (listener: () => void) => listeners.add(listener),
    removeListener: (listener: () => void) => listeners.delete(listener),
  }));

  const container = document.body.appendChild(document.createElement('div'));
  container.innerHTML = renderToString(page);
  reduced = true;
  listeners.forEach((listener) => listener());

  const onError = vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => {
    hydrateRoot(container, page);
  });

  expect(onError).not.toHaveBeenCalled();
  for (const text of ['Fade', 'Slide', 'Scale', 'Height']) {
    const element = Array.from(container.querySelectorAll('div')).find(
      (div) => div.textContent === text,
    );
    await waitFor(() => expect(element).toHaveStyle({ opacity: '1' }), { timeout: 200 });
  }
  expect(container.querySelector('p')).toHaveTextContent('reduced');
});
