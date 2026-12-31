import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { switchLights } from '../lib/lights';
import { dimmed } from '../lib/selection';
import { photo, price, site, startingAt } from '../shared/content';
import { Icon } from './Icon';
import { Lit } from './Lights';
import { photoSources } from './Photo';

export const wide = '(min-width: 620px)';
export const wideSizes = '100vw';

/** The same table photographed twice. The candlelit version loads after the page settles, or as soon as someone reaches for the button. */
export function Hero() {
  const [candle, setCandle] = createSignal(false);
  let candleImage: HTMLImageElement | undefined;

  onMount(() => {
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const timer = setTimeout(() => setCandle(true), 2500);
    onCleanup(() => clearTimeout(timer));
  });

  async function toggle() {
    const low = !dimmed();
    setCandle(true);
    if (low) await candleImage?.decode().catch(() => {});
    switchLights(low);
  }

  return <section class="hero" aria-labelledby="hero-title">
    <div class="shell hero-copy"><div>
      <h1 id="hero-title">Wedding and Event Decor, <Lit>Set Up for You</Lit></h1>
      <p class="lead">We decorate your stage and tables with draping, flowers, and candles, then take it all down. Serving {site.area}.</p>
      <div id="hero-actions" class="hero-actions">
        <a class="button button-primary" href="#request">Check My Date</a>
        <button type="button" class="button button-quiet" onClick={toggle}
          onPointerEnter={() => setCandle(true)} onFocus={() => setCandle(true)}>
          <Icon name="light" size={16} />{dimmed() ? 'Lights Up' : 'Dim the Lights'}
        </button>
      </div>
      <p class="hero-prices">Birthdays from {price(startingAt('family')!)}. Weddings from {price(startingAt('wedding')!)}.</p>
    </div></div>
    <div class="hero-stage">
      <picture>
        <source media={wide} srcset={photoSources('stage-day-wide')} sizes={wideSizes} width={photo('stage-day-wide').width} height={photo('stage-day-wide').height} />
        <img src="/images/stage-day-tall.webp" srcset={photoSources('stage-day-tall')} sizes="100vw" alt={photo('stage-day-wide').alt}
          width={photo('stage-day-tall').width} height={photo('stage-day-tall').height} fetchpriority="high" />
      </picture>
      <Show when={candle()}>
        <picture class="hero-candle">
          <source media={wide} srcset={photoSources('stage-candle-wide')} sizes={wideSizes} />
          <img ref={candleImage} src="/images/stage-candle-tall.webp" srcset={photoSources('stage-candle-tall')} sizes="100vw" alt="" decoding="async" />
        </picture>
      </Show>
    </div>
  </section>;
}
