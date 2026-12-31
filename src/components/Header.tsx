import { createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { site, telephone } from '../shared/content';
import { Icon } from './Icon';
import { Logo } from './Logo';

const links = [
  { href: '#celebrations', label: 'Celebrations' },
  { href: '#room', label: 'What We Do' },
  { href: '#looks', label: 'Looks' },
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
        <a class="text-link nav-design" href="/design">Design Your Event</a>
      </nav>
      <div class="flex items-center gap-2">
        <Show when={telephone}>
          <a class="button button-quiet header-phone" href={telephone} aria-label={`Call ${site.phone}`}><Icon name="phone" size={16} /><span class="min-[620px]:hidden">Call</span></a>
        </Show>
        <a class="button button-primary header-request" href="#request">Check My Date</a>
      </div>
    </div>
  </header>;
}
