/**
 * Parts further down the page wait, then come in once they are in view: `data-draw` draws a string of lights, `data-reveal` fades.
 * Only this script hides anything, so the page is complete without it.
 */
export function revealOnScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const watch = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) { target.classList.remove('waiting'); watch.unobserve(target); }
  }, { rootMargin: '0px 0px -14% 0px' });
  for (const part of document.querySelectorAll('[data-draw], [data-reveal]')) if (part.getBoundingClientRect().top > innerHeight * .86) {
    part.classList.add('waiting');
    watch.observe(part);
  }
  return () => watch.disconnect();
}

let timer: ReturnType<typeof setTimeout> | undefined;
const stop = () => clearTimeout(timer);

/**
 * Glides to a part of the page. Safari drops its own smooth scrolling when something else moves at the same moment,
 * so this checks that it arrived and finishes the trip if not.
 */
export function glideTo(target: HTMLElement) {
  // The next Tab carries on from here, as it would after a normal link.
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  let last = NaN;
  let still = 0;
  const go = () => {
    if (scrollY === last && still++ > 5) return;
    if (scrollY === last || Number.isNaN(last)) target.scrollIntoView({ behavior });
    last = scrollY;
    timer = setTimeout(go, 150);
  };
  stop();
  go();
}

/** Links within the page glide there and leave the address alone. */
export function scrollLinks() {
  const follow = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById((event.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')?.hash.slice(1) ?? '');
    if (!target) return;
    event.preventDefault();
    glideTo(target);
  };
  // Someone who scrolls by hand is in charge.
  const hand = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
  document.addEventListener('click', follow);
  for (const type of hand) addEventListener(type, stop, { passive: true });
  return () => { stop(); document.removeEventListener('click', follow); for (const type of hand) removeEventListener(type, stop); };
}
