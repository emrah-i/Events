import { faArrowRotateLeft, faArrowRotateRight, faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { createEffect, createSignal, on, onCleanup, onMount, Show, untrack } from 'solid-js';
import { Glyph } from '../components/Icon';
import { switchLights } from '../lib/lights';
import { dimmed } from '../lib/selection';
import { recipe } from '../shared/design';
import { tableRecipe } from '../shared/table';
import { NoDrawing } from './scene/engine';
import { steady, zooms, type Orbit } from './scene/stage';
import { homeOf, isTable, prepare, Studio, type Room, type Shot, type Subject } from './scene/studio';

const frame = () => new Promise<number>(requestAnimationFrame);

/** The live picture of a stage or a table: a three-dimensional model, lit and photographed again after every change. */
export function Stage(props: { subject: Subject; onFail: (reason: 'connection' | 'browser') => void; /** Tells whether the words had to hang over the arch. */ onSign: (above: boolean) => void; /** Hands back a way to change the lights, which waits for the new picture. */ lights: (change: (low: boolean) => Promise<void>) => void }) {
  let canvas!: HTMLCanvasElement;
  let last!: HTMLCanvasElement;
  let studio: Studio | undefined;
  let shot: Shot | undefined;
  const [size, setSize] = createSignal('');
  const [waiting, setWaiting] = createSignal(true);
  const [again, setAgain] = createSignal(0);
  const [place, setPlace] = createSignal(homeOf(props.subject));
  const [touched, setTouched] = createSignal(false);

  onMount(() => {
    const measure = () => setSize(`${canvas.clientWidth} ${canvas.clientHeight}`);
    const watch = new ResizeObserver(measure);
    watch.observe(canvas);
    onCleanup(() => watch.disconnect());
    measure();
    // The browser may take the graphics card away, for example while the phone sleeps.
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); studio = undefined; });
    canvas.addEventListener('webglcontextrestored', () => setAgain(count => count + 1));
    // Saving the bare canvas would leave the watermark behind. "Save Picture" keeps it.
    canvas.addEventListener('contextmenu', event => { event.preventDefault(); });
    // A pinch on a trackpad. Plain scrolling still moves the page.
    canvas.addEventListener('wheel', event => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      zoomAt(Math.exp(-event.deltaY * .01), event.clientX, event.clientY);
    }, { passive: false });
    props.lights(relight);
  });
  onCleanup(() => { turn++; studio?.engine.dispose(); studio = undefined; });

  /** The whole picture, in pixels: only as many as the screen can show. */
  const full = (wide: number, high: number) => {
    const scale = Math.min(devicePixelRatio, 2, Math.sqrt(2_400_000 / (wide * high)));
    return [Math.round(wide * scale), Math.round(high * scale)] as const;
  };
  /** Buttons and notes sit over the edges, so the stage keeps clear of them. */
  const clear = (high: number): Room => innerWidth < 900 ? { top: 20 / high, bottom: 34 / high, side: .02 } : { top: 84 / high, bottom: 118 / high, side: .04 };
  let turn = 0;
  createEffect(on([() => props.subject, size, again], async ([subject, room], before) => {
    // A table starts from its own angle, and so does the stage when they come back to it.
    if (before && isTable(before[0]) !== isTable(subject)) setPlace(homeOf(subject));
    const [wide, high] = room.split(' ').map(Number);
    if (!wide || !high) return;
    const mine = ++turn;
    const slow = setTimeout(() => setWaiting(true), 350);
    try {
      studio ??= new Studio(canvas);
      const ready = await prepare(subject, untrack(dimmed));
      if (mine !== turn || !studio) return;
      props.onSign(!!ready.stage.sign?.above);
      const changed = before?.[0] !== subject;
      // The old picture stays on top until the new one is ready, then fades.
      if (shot) {
        last.width = canvas.width;
        last.height = canvas.height;
        last.getContext('2d')!.drawImage(canvas, 0, 0);
        last.classList.add('d-hold');
      }
      drawn = place();
      const next = studio.arrange(ready, ...full(wide, high), clear(high), drawn);
      let shown = false;
      const show = () => {
        studio!.develop();
        if (shown) return;
        shown = true;
        shot = next;
        last.classList.remove('d-hold');
        if (changed && !matchMedia('(prefers-reduced-motion: reduce)').matches) last.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' });
        clearTimeout(slow);
        setWaiting(false);
      };
      delete canvas.dataset.ready;
      if (!await finish(mine, show)) return;
      show();
      canvas.dataset.ready = '';
      // Someone may already have started turning it.
      void walk();
    } catch (error) {
      if (mine === turn) { setWaiting(false); last.classList.remove('d-hold'); props.onFail(error instanceof NoDrawing ? 'browser' : 'connection'); }
    } finally {
      clearTimeout(slow);
    }
  }));
  /** Lets in all the light, a little per frame. `show` runs whenever the picture is worth showing. Returns false if something newer took over. */
  async function finish(mine: number, show?: () => void) {
    for (let i = 1; studio!.expose(); i++) {
      if (i % 4) continue;
      if (studio!.progress > .4) show?.();
      await frame();
      if (mine !== turn || !studio) return false;
    }
    return true;
  }

  /** Photographs the stage in the other light first, then changes it together with the page. */
  async function relight(low: boolean) {
    const [wide, high] = size().split(' ').map(Number);
    const mine = ++turn;
    let done = false;
    try {
      if (!studio || !shot) return;
      const ready = await prepare(props.subject, low);
      if (mine !== turn || !studio) return;
      delete canvas.dataset.ready;
      drawn = place();
      shot = studio.arrange(ready, ...full(wide, high), clear(high), drawn);
      if (!await finish(mine)) return;
      done = true;
      switchLights(low, () => studio?.develop());
      canvas.dataset.ready = '';
      void walk();
    } catch { /* The page still changes below. */ } finally {
      // Without a finished picture, the page changes now and the stage is drawn again.
      if (!done) { switchLights(low); setAgain(count => count + 1); }
    }
  }

  let walking = false;
  let drawn: Orbit = homeOf(props.subject);
  let quality = 1;
  /** Follows the hand with a few lights at a time, then lets in the rest once it stops. */
  async function walk() {
    if (walking || !shot || canvas.dataset.ready === undefined || drawn === place()) return;
    walking = true;
    const mine = turn;
    const [wide, high] = size().split(' ').map(Number);
    let before = 0;
    try {
      while (mine === turn && studio && shot) {
        if (drawn !== place()) {
          delete canvas.dataset.ready;
          drawn = place();
          // A slower phone draws fewer pixels while moving, so the stage keeps up.
          const now = performance.now();
          if (before) quality = now - before > 42 ? Math.max(.35, quality * .8) : now - before < 20 ? Math.min(1, quality * 1.04) : quality;
          before = now;
          const [w, h] = full(wide, high);
          studio.walk(shot, drawn, Math.round(w * quality), Math.round(h * quality));
          studio.glance();
        } else {
          if (before) { studio.walk(shot, drawn, ...full(wide, high)); before = 0; }
          let more = true;
          for (let i = 0; i < 4 && more; i++) more = studio.expose();
          // Show it only once it’s smoother than what is on screen.
          if (!more || studio.progress > .4) studio.develop();
          if (!more) { canvas.dataset.ready = ''; break; }
        }
        await frame();
      }
    } finally { walking = false; }
  }
  const move = (change: Partial<Orbit>) => {
    setTouched(true);
    setPlace(now => steady({ ...now, ...change }));
    void walk();
  };
  /** Zooms toward a point, so what is under the pointer stays there. */
  function zoomAt(by: number, clientX: number, clientY: number, slide = [0, 0]) {
    const box = canvas.getBoundingClientRect();
    const [px, py] = [(clientX - box.left) / box.width * 2 - 1, 1 - (clientY - box.top) / box.height * 2];
    const { zoom, x, y } = place();
    const next = Math.min(zooms[1], Math.max(zooms[0], zoom * by));
    const drift = 1 / zoom - 1 / next;
    move({ zoom: next, x: x + px * drift - slide[0] / box.width * 2 / next, y: y + py * drift + slide[1] / box.height * 2 / next });
  }
  const zoomBy = (by: number) => move({ zoom: place().zoom * by });

  // One finger or the mouse turns the stage, or slides it once zoomed in. Two fingers zoom and slide.
  const fingers = new Map<number, { x: number; y: number }>();
  let travelled = 0;
  const middle = () => {
    const [a, b] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  };
  const press = (event: PointerEvent) => {
    travelled = 0;
    if (event.button) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent) => {
    const from = fingers.get(event.pointerId);
    if (!from) return;
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
    travelled += Math.hypot(dx, dy);
    if (fingers.size === 2) {
      const was = middle();
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const now = middle();
      zoomAt(now.apart / was.apart, now.x, now.y, [now.x - was.x, now.y - was.y]);
      return;
    }
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (fingers.size > 2 || travelled < 5) return;
    if (place().zoom > 1) return zoomAt(1, event.clientX, event.clientY, [dx, dy]);
    move({ turn: place().turn - dx * .005, lift: place().lift + (event.pointerType === 'mouse' ? dy * .003 : 0) });
  };
  const release = (event: PointerEvent) => fingers.delete(event.pointerId);

  return <>
    <canvas ref={canvas} classList={{ 'd-picture': true, 'd-close': place().zoom > 1 }} role="img" aria-label={`Your ${isTable(props.subject) ? 'guest table' : 'stage'}. ${(isTable(props.subject) ? tableRecipe(props.subject) : recipe(props.subject)).map(line => `${line.label}: ${line.value}`).join('. ')}.`}
      onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={release} />
    <canvas ref={last} class="d-picture d-last" aria-hidden="true" />
    <Show when={waiting()}><p class="d-waiting">Setting up your {isTable(props.subject) ? 'table' : 'stage'}…</p></Show>
    <Show when={!touched() && !waiting()}><p class="d-tip">Drag to look around</p></Show>
    <div class="d-move" role="group" aria-label="Move the picture">
      <button type="button" aria-label="Zoom in" disabled={place().zoom >= zooms[1]} onClick={() => zoomBy(1.4)}><Glyph icon={faPlus} size={16} /></button>
      <button type="button" aria-label="Zoom out" disabled={place().zoom <= zooms[0]} onClick={() => zoomBy(1 / 1.4)}><Glyph icon={faMinus} size={16} /></button>
      <button type="button" aria-label="Turn left" onClick={() => move({ turn: place().turn + Math.PI / 12 })}><Glyph icon={faArrowRotateLeft} size={16} /></button>
      <button type="button" aria-label="Turn right" onClick={() => move({ turn: place().turn - Math.PI / 12 })}><Glyph icon={faArrowRotateRight} size={16} /></button>
    </div>
  </>;
}
