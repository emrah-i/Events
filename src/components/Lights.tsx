import { For, type JSX } from 'solid-js';

/** Three swags of wire, and where the bulbs hang from them. */
const swags = [[3, 4, 55, 25, 108, 6], [108, 6, 160, 27, 212, 6], [212, 6, 265, 25, 317, 4]] as const;
const at = (t: number, a: number, b: number, c: number) => Math.round(((1 - t) ** 2 * a + 2 * t * (1 - t) * b + t ** 2 * c) * 10) / 10;
const bulbs = swags.flatMap(([ax, ay, bx, by, cx, cy]) => [.2, .5, .8].map(t => [at(t, ax, bx, cx), at(t, ay, by, cy)] as const));
const wire = `M3 4${swags.map(([, , bx, by, cx, cy]) => `Q${bx} ${by} ${cx} ${cy}`).join('')}`;

/** A string of lights under a few words of a heading. The wire draws itself, then the bulbs come on one by one. */
export function Lit(props: { children: JSX.Element }) {
  return <span class="lit" data-draw>{props.children}<svg aria-hidden="true" viewBox="0 0 320 32" fill="none">
    <path class="lit-wire" pathLength="1" d={wire} />
    <For each={bulbs}>{([x, y]) => <g class="bulb"><path d={`M${x} ${y}v3`} /><circle cx={x} cy={y + 7.5} r="4.600" /></g>}</For>
  </svg></span>;
}

/** One swag with two bulbs. Side by side they make a string of any length. */
export function Swag() {
  return <>
    <svg class="swag-wire" aria-hidden="true" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M0 4Q100 60 200 4" /></svg>
    <i class="swag-bulb" /><i class="swag-bulb" />
  </>;
}

/** Lights strung across the whole page. */
export function StringLights() {
  return <div class="string-lights" aria-hidden="true" data-draw><For each={[0, 1, 2, 3, 4, 5]}>{() => <div class="swag"><Swag /></div>}</For></div>;
}
