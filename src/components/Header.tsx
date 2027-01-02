import { createSignal, For, onCleanup, onMount } from 'solid-js';
import { site } from '../shared/content';
import { Logo } from './Logo';

const links = [
  { href: '#celebrations', label: 'Celebrations' },
  { href: '#room', label: 'What We Do' },
  { href: '#looks', label: 'Looks' },
  { href: '#questions', label: 'Questions' },
];

/** Clear while the landing photo is behind it. It fills in once the page scrolls. */
export function Header() {
  const [top, setTop] = createSignal(true);
  onMount(() => {
    const check = () => setTop(scrollY < 24);
    check();
    addEventListener('scroll', check, { passive: true });
    onCleanup(() => removeEventListener('scroll', check));
  });
  return <header class="site-header" data-top={top() ? '' : undefined}>
    <div class="shell flex h-full items-center justify-between gap-3 sm:gap-6">
      <a href="/" aria-label={`${site.businessName} home`}><Logo /></a>
      <nav aria-label="Main" class="site-nav">
        <For each={links}>{link => <a class="text-link" href={link.href}>{link.label}</a>}</For>
        {/* DESIGNER OFF: <a class="text-link nav-design" href="/design">Design Your Event</a> */}
      </nav>
      <a class="button button-primary header-request" href="#request">Check My Date</a>
    </div>
  </header>;
}
