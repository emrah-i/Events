import { createSignal, For, lazy, Show, Suspense } from 'solid-js';
import { selectLook } from '../lib/selection';
import { looks, photo } from '../shared/content';
import { Icon } from './Icon';
import { Lit } from './Lights';
import { Photo } from './Photo';

const Lightbox = lazy(() => import('./Lightbox'));

export function Looks() {
  const [open, setOpen] = createSignal<number>();
  let strip!: HTMLUListElement;
  const move = (direction: number) => strip.scrollBy({ left: direction * strip.clientWidth * .7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  return <section id="looks" class="looks" aria-labelledby="looks-title">
    <div class="section">
      <div class="shell section-head">
        <div data-reveal>
          <h2 id="looks-title">Looks to <Lit>Start From</Lit></h2>
          <p class="after-heading">See something you like? Add it to your request, and we’ll change the colors, size, and flowers to suit you.</p>
        </div>
        <div class="strip-buttons">
          <button type="button" class="button button-quiet" aria-label="Earlier looks" onClick={() => move(-1)}><Icon name="previous" size={16} /></button>
          <button type="button" class="button button-quiet" aria-label="More looks" onClick={() => move(1)}><Icon name="next" size={16} /></button>
        </div>
      </div>
      <ul role="list" class="strip" data-scroll data-reveal="each" ref={strip}>
        <For each={looks}>{(look, index) => <li classList={{ tall: photo(look.photo).height > photo(look.photo).width }}>
          <button type="button" class="look-photo" aria-label={`View ${look.name} larger`} onClick={() => setOpen(index())}>
            <Photo id={look.photo} decorative sizes="(min-width: 620px) 690px, 78vw" />
          </button>
          <h3>{look.name}</h3>
          <a class="text-link" href="#request" onClick={() => selectLook(look.name)}>Use this look<span class="sr-only"> {look.name}</span> <Icon name="arrow" size={13} /></a>
        </li>}</For>
      </ul>
    </div>
    <Show when={open() !== undefined}>
      <Suspense><Lightbox start={open()!} onClose={() => setOpen(undefined)} /></Suspense>
    </Show>
  </section>;
}
