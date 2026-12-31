import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { For, Show, type JSX } from 'solid-js';
import { Glyph } from '../components/Icon';

type Option<T extends string> = { id: T; name: string };
type Group<T extends string, O extends Option<T>> = { name: string; legend: string; hideLegend?: boolean; /** Shown even when there is only one to pick. */ always?: boolean; options: readonly O[]; value: T; onChange: (value: T) => void };

/** Every choice is a real radio group, so arrow keys and screen readers work without extra code. */
function Radios<T extends string, O extends Option<T>>(props: Group<T, O> & { class: string; item: string; children: (option: O) => JSX.Element }) {
  return <Show when={props.options.length > (props.always ? 0 : 1)}><fieldset class="d-group">
    <legend classList={{ 'field-label': true, 'sr-only': props.hideLegend }}>{props.legend}</legend>
    <div class={props.class}>
      <For each={props.options}>{option => <label class={props.item}>
        <input type="radio" name={`d-${props.name}`} value={option.id} checked={props.value === option.id} onChange={() => props.onChange(option.id)} />
        {props.children(option)}
      </label>}</For>
    </div>
  </fieldset></Show>;
}

export function Segments<T extends string>(props: Group<T, Option<T>>) {
  return <Radios {...props} class="d-segments" item="d-segment">{option => <span>{option.name}</span>}</Radios>;
}

export function Tiles<T extends string, O extends Option<T> & { line?: string }>(props: Group<T, O> & { picture: (id: T) => JSX.Element; kind?: string }) {
  return <Radios {...props} class={`d-tiles ${props.kind ?? ''}`} item="d-tile">{option => <span>
    <Show when={option.id !== 'none'} fallback={<svg class="d-none" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="13" /><path d="m11 29 18-18" /></svg>}>{props.picture(option.id)}</Show>
    <span><b>{option.name}</b><Show when={option.line}><small>{option.line}</small></Show></span>
  </span>}</Radios>;
}

/** Any number of choices at once. */
export function Checks<T extends string>(props: { legend: string; options: readonly Option<T>[]; value: readonly T[]; onChange: (id: T, on: boolean) => void; picture: (id: T) => JSX.Element }) {
  return <Show when={props.options.length}><fieldset class="d-group">
    <legend class="field-label">{props.legend}</legend>
    <div class="d-tiles d-four">
      <For each={props.options}>{item => <label class="d-tile d-check">
        <input type="checkbox" checked={props.value.includes(item.id)} onChange={event => props.onChange(item.id, event.currentTarget.checked)} />
        <span>{props.picture(item.id)}<span><b>{item.name}</b></span><Glyph icon={faCheck} size={13} class="d-tick" /></span>
      </label>}</For>
    </div>
  </fieldset></Show>;
}

export function Swatches<T extends string>(props: Group<T, Option<T> & { tone: string }>) {
  const chosen = () => props.options.find(option => option.id === props.value)?.name;
  return <Radios {...props} always class="d-swatches" item="d-swatch" legend={`${props.legend}: ${chosen()}`}>{option => <>
    <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill={option.tone} /></svg><span class="sr-only">{option.name}</span>
  </>}</Radios>;
}
