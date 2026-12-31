import { setDimmed } from './selection';

/** Recolors the page in one step. Hover fades are off while it happens, or buttons would trail behind. */
function apply(low: boolean, also?: () => void) {
  const page = document.documentElement;
  page.toggleAttribute('data-switching', true);
  setDimmed(low);
  if (low) page.setAttribute('data-lights', 'low');
  else page.removeAttribute('data-lights');
  also?.();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.querySelector('.hero, .site-header') ?? page).backgroundColor);
  void page.offsetHeight; // Settles the new colors before hover fades return.
  page.removeAttribute('data-switching');
}

/** Dims or brightens the whole page. Browsers without view transitions, and people who prefer less motion, get an instant change. `also` runs at the same moment, for pictures that change with the page. */
export function switchLights(low: boolean, also?: () => void) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(low, also);
  // A second click cuts the first fade short, which rejects `ready`.
  const fade = document.startViewTransition(() => apply(low, also));
  fade.ready.catch(() => {});
  // The page ignores clicks while it fades, so a click ends the fade.
  const finish = () => fade.skipTransition();
  addEventListener('pointerdown', finish);
  void fade.finished.finally(() => removeEventListener('pointerdown', finish));
}
