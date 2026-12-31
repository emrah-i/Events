import { createSignal, For } from 'solid-js';
import { selectType } from '../lib/selection';
import { moreCelebrations } from '../shared/content';
import { Photo } from './Photo';
import { hushTip, placeTip, Tip } from './Tip';

/** Everything else we decorate. The groups share one space, so the list never makes the page longer. */
export function MorePhotos() {
  return <div class="occasion-photo photo-grid"><For each={moreCelebrations.photos}>{id => <Photo id={id} sizes="(min-width: 900px) min(22vw, 330px), 50vw" />}</For></div>;
}

export function MoreList() {
  const { groups } = moreCelebrations;
  const [open, setOpen] = createSignal(groups[0].id);
  return <>
    <div class="more-switch" role="group" aria-label="Kinds of celebrations">
      <For each={groups}>{group => <button type="button" aria-pressed={open() === group.id} onClick={() => setOpen(group.id)}>{group.name}</button>}</For>
    </div>
    <div class="more-groups">
      <For each={groups}>{group => <ul role="list" classList={{ active: open() === group.id }} aria-label={group.name}>
        <For each={group.items}>{item => <li class="has-tip" onPointerEnter={placeTip} onFocusIn={placeTip} onKeyDown={hushTip}>
          <a href="#request" aria-describedby={`about-${item.id}`} onClick={() => selectType(item.id)}>{item.name}</a>
          <Tip id={`about-${item.id}`} text={item.tradition ? `${item.about.replace(/\.$/, '')} (${item.tradition}).` : item.about} />
        </li>}</For>
      </ul>}</For>
    </div>
    <p class="more-ask">Don’t see yours? <a class="inline-link" href="#request" onClick={() => selectType('other')}>Ask us about it</a></p>
  </>;
}
