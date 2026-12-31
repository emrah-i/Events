import { createSignal, For, onMount } from 'solid-js';
import { glideTo } from '../lib/motion';
import { selectLook } from '../lib/selection';
import { looks, photo } from '../shared/content';
import { Icon } from './Icon';
import { photoSources } from './Photo';

/** Loaded the first time someone opens a photo. */
export default function Lightbox(props: { start: number; onClose: () => void }) {
  const [index, setIndex] = createSignal(props.start);
  const look = () => looks[index()];
  const step = (direction: number) => setIndex((index() + direction + looks.length) % looks.length);
  let dialog!: HTMLDialogElement;
  onMount(() => dialog.showModal());

  /** Fades out first. */
  async function leave() {
    dialog.classList.add('leaving');
    await Promise.allSettled(dialog.getAnimations({ subtree: true }).map(item => item.finished));
    dialog.close();
  }
  async function use() {
    selectLook(look().name);
    await leave();
    glideTo(document.getElementById('request')!);
  }

  return <dialog ref={dialog} class="lightbox" aria-label={look().name} onClose={props.onClose} onCancel={event => { event.preventDefault(); void leave(); }}
    onClick={event => { if (event.target === dialog) void leave(); }}
    onKeyDown={event => { if (event.key === 'ArrowRight') step(1); if (event.key === 'ArrowLeft') step(-1); }}>
    <For each={[look()]}>{() => <img src={`/images/${look().photo}.webp`} srcset={photoSources(look().photo)} sizes="92vw" alt={photo(look().photo).alt}
      width={photo(look().photo).width} height={photo(look().photo).height} />}</For>
    <div class="lightbox-bar">
      <p aria-live="polite">{look().name} <span>{index() + 1} of {looks.length}</span></p>
      <button type="button" class="button button-quiet" aria-label="Previous look" onClick={() => step(-1)}><Icon name="previous" size={16} /></button>
      <button type="button" class="button button-quiet" aria-label="Next look" onClick={() => step(1)}><Icon name="next" size={16} /></button>
      <button type="button" class="button button-primary" onClick={use}>Use This Look</button>
      <button type="button" class="button button-quiet" aria-label="Close" onClick={leave}><Icon name="close" size={16} /></button>
    </div>
  </dialog>;
}
