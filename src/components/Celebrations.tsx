import { createSignal, For, onMount, Show } from 'solid-js';
import { selectType } from '../lib/selection';
import { celebrations, price } from '../shared/content';
import { Charm } from './Charm';
import { Lit, Swag } from './Lights';
import { MoreList, MorePhotos } from './MoreCelebrations';
import { Photo } from './Photo';
import { hushTip, placeTip, Tip } from './Tip';

/** The last charm on the string holds everything without a photo and price of its own. */
const charms = [...celebrations, { id: 'more', name: 'More Celebrations' }];

/** Each celebration hangs from one string of lights, in the order a family meets them. Choosing one lights it up and shows it below. */
export function Celebrations() {
  const [chosen, setChosen] = createSignal(celebrations.findIndex(item => item.id === 'wedding'));
  // Until scripts run, every celebration can be read.
  const [ready, setReady] = createSignal(false);
  onMount(() => setReady(true));
  const tabs: HTMLButtonElement[] = [];
  let panels!: HTMLDivElement;
  /** The space below grows or shrinks gently when the next one is taller or shorter. */
  function choose(index: number) {
    const before = panels.offsetHeight;
    setChosen(index);
    const after = panels.offsetHeight;
    if (before !== after && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      panels.animate({ height: [`${before}px`, `${after}px`] }, { duration: 500, easing: 'cubic-bezier(.3, 0, .2, 1)' });
  }
  const hidden = (index: number) => ready() && chosen() !== index ? 'true' as const : undefined;
  function onKeyDown(event: KeyboardEvent) {
    const last = charms.length - 1;
    const next = { ArrowRight: chosen() === last ? 0 : chosen() + 1, ArrowLeft: chosen() ? chosen() - 1 : last, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    choose(next);
    tabs[next].focus();
  }

  return <section id="celebrations" class="celebrations" aria-labelledby="celebrations-title">
    <div class="shell section">
      <h2 id="celebrations-title" data-reveal>What Are You <Lit>Celebrating?</Lit></h2>
      <div class="garland" role="tablist" aria-labelledby="celebrations-title" data-draw onKeyDown={onKeyDown}>
        <For each={charms}>{(item, index) => <div classList={{ 'swag garland-part': true, 'has-tip': item.id === 'more' }} role="presentation" onPointerEnter={placeTip} onFocusIn={placeTip} onKeyDown={hushTip}>
          <Swag />
          <button ref={tab => { tabs[index()] = tab; }} type="button" role="tab" id={`tab-${item.id}`} aria-controls={`celebration-${item.id}`}
            aria-describedby={item.id === 'more' ? 'about-more' : undefined} aria-selected={chosen() === index()} tabindex={chosen() === index() ? 0 : -1} onClick={() => choose(index())}>
            <Charm id={item.id} /><span>{item.name}</span>
          </button>
          <Show when={item.id === 'more'}><Tip id="about-more" text="Everything else we decorate, from nikkahs to graduations." below /></Show>
        </div>}</For>
      </div>
      <div class="occasions" ref={panels} data-reveal>
        <For each={celebrations}>{(item, index) => <div classList={{ occasion: true, active: chosen() === index() }} role="tabpanel" aria-hidden={hidden(index())} id={`celebration-${item.id}`} aria-labelledby={`tab-${item.id}`}>
          <div class="occasion-photo"><Photo id={item.photo} sizes="(min-width: 900px) min(58vw, 860px), 100vw" /></div>
          <div class="occasion-copy">
            <h3>{item.name}</h3>
            <Show when={item.turkish}><p class="turkish" lang="tr">{item.turkish}</p></Show>
            <p class="occasion-line">{item.line}</p>
            <p class="occasion-price">From {price(item.from)}</p>
            <a class="button button-primary" href="#request" onClick={() => selectType(item.id)}>Check My Date<span class="sr-only"> for {item.name}</span></a>
          </div>
        </div>}</For>
        <div classList={{ occasion: true, active: chosen() === celebrations.length }} role="tabpanel" aria-hidden={hidden(celebrations.length)} id="celebration-more" aria-labelledby="tab-more">
          <MorePhotos />
          <div class="occasion-copy occasion-more">
            <h3>More Celebrations</h3>
            <p class="occasion-line">Choose yours to start your request.</p>
            <MoreList />
          </div>
        </div>
      </div>
    </div>
  </section>;
}
