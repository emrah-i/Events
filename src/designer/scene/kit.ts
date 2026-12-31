/** What stages and tables share: cloth, metal, candles, the light they give, and the room around them. */
import { materials, type Design, type MaterialId } from '../../shared/design';
import { toLinear, type Mesh } from './assets';
import type { Shape, Surface } from './engine';
import * as flora from './flora';
import * as made from './furniture';
import { add, dot, mix, sub, times, type Vec } from './math';
import type { Print } from './print';
import { place } from './shapes';

/** Something to draw: a flower by name, or a shape made for this stage. */
export type Piece = { shape: Shape | Mesh; surface: Surface; copies: number[] | Float32Array; /** Words to draw on it. */ print?: Print };
/** Adds something to the picture. */
export type Show = (shape: Shape | Mesh, surface: Surface, copies?: number[] | Float32Array) => void;
/** Adds a light. */
export type Glow = (at: Vec, power: number, color?: Vec) => void;

/** The renderer expects things about the size of a bouquet, so ten inches here are one of its units. */
export const scale = .1;
export const tone = (id: MaterialId) => toLinear(materials[id].tone);
export const drapery = (id: MaterialId): Surface => ({ kind: 'plain', color: tone(id), rough: .62, shine: .22, through: .22, depth: .12, grain: .05, scale: .7 });
/** Hanging cloth, in the fabric the customer chose. */
export const fabricOf = (id: MaterialId, fabric: Design['fabric']): Surface => fabric === 'sheer' ? { ...drapery(id), solid: mix(.86, .52, Math.min(1, dot(tone(id), [.3, .6, .1]) * 1.8)), through: .5, shine: .1 }
  : fabric === 'velvet' ? { ...drapery(id), color: times(tone(id), .8), rough: .95, shine: .5, through: .02, grain: .12, scale: .12 } : drapery(id);
export const upholstery = (id: MaterialId): Surface => ({ kind: 'plain', color: times(tone(id), .94), rough: .8, shine: .16, grain: .06, scale: .2 });
export const metals: Record<Design['metal'], Surface> = {
  gold: { kind: 'plain', color: [.80, .52, .20], metal: true, rough: .40, shine: 1 },
  silver: { kind: 'plain', color: [.72, .73, .76], metal: true, rough: .38, shine: 1 },
  white: { kind: 'plain', color: [.86, .85, .82], rough: .45, shine: .5 },
};
export const paint = (color: Vec): Surface => ({ kind: 'plain', color, rough: .6, shine: .2 });
export const wax: Surface = { kind: 'plain', color: [.84, .76, .62], rough: .5, shine: .4, through: .35, depth: .1 };
export const clear: Surface = { kind: 'plain', color: [.93, .95, .96], rough: .2, shine: 3, solid: .10, glass: true, shadow: false };
export const warm: Vec = [1, .50, .17];
/** What every soft light is multiplied by. In the evening the candles do the work. */
export const moodOf = (evening: boolean): Vec => evening ? [.10, .078, .068] : [1, 1, 1];

/** Bare flames without a glass around them: candelabra and chandeliers. */
export type Taper = { at: Vec; size: number };
export function burnTapers(tapers: readonly Taper[], evening: boolean, show: Show) {
  if (!tapers.length) return;
  const up: Vec = [0, 1, 0];
  show(made.pillar(), wax, tapers.flatMap(({ at: spot, size }) => place(spot, up, 0, [1.05 * size, 4.6 * size, 1.05 * size])));
  show(made.flame(), { kind: 'plain', color: [1, .62, .24], glow: evening ? 11 : 4, shadow: false }, tapers.flatMap(({ at: spot, size }) => place(add(spot, [0, 4.6 * size, 0]), up, 0, [1 * size, 2 * size, 1 * size])));
  if (evening) show(made.bead(), { kind: 'plain', color: warm, halo: .2, shadow: false }, tapers.flatMap(({ at: spot, size }) => place(add(spot, [0, 5.6 * size, 0]), up, 0, 5.5 * size)));
}
/** Candles in glass cylinders, standing at `at`. `flame` is its size next to a big candle's. */
export type Candle = { at: Vec; wide: number; tall: number; flame?: number };
export function burnCandles(candles: readonly Candle[], evening: boolean, show: Show) {
  if (!candles.length) return;
  const flames: number[] = [];
  const up: Vec = [0, 1, 0];
  show(made.glass(), clear, candles.flatMap(({ at, wide, tall }) => place(at, up, 0, [wide, tall, wide])));
  show(made.pillar(), wax, candles.flatMap(({ at, wide, tall }) => place(add(at, [0, .3, 0]), up, 0, [wide * .66, tall * .55, wide * .66])));
  for (const { at, tall, flame = 1 } of candles) flames.push(...place(add(at, [0, .3 + tall * .55, 0]), up, 0, [1.1 * flame, 2.1 * flame, 1.1 * flame]));
  show(made.flame(), { kind: 'plain', color: [1, .62, .24], glow: evening ? 11 : 4, shadow: false }, flames);
  if (evening) show(made.bead(), { kind: 'plain', color: warm, halo: .26, shadow: false }, candles.flatMap(({ at, tall, flame = 1 }) => place(add(at, [0, 1.2 * flame + tall * .55, 0]), up, 0, 8 * flame)));
}
/** Neighboring candles share one light, so there are never more than `room` of them. */
export function shareLight(candles: readonly Candle[], room: number, glow: Glow) {
  if (!candles.length) return;
  const most = Math.max(1, room);
  let groups = candles.map(candle => [candle]);
  const middle = (group: readonly (typeof candles)[number][]) => times(group.reduce((sum, { at, tall }) => add(sum, [at[0], at[1] + tall * .75 + 3, at[2]]), [0, 0, 0] as Vec), 1 / group.length);
  while (groups.length > 1) {
    let [a, b, nearest] = [0, 1, Infinity];
    const places = groups.map(middle);
    for (let i = 0; i < groups.length; i++) for (let k = i + 1; k < groups.length; k++) {
      const gap = Math.hypot(...sub(places[i], places[k]));
      if (gap < nearest) [a, b, nearest] = [i, k, gap];
    }
    if (nearest > 17 && groups.length <= most) break;
    groups = [...groups.filter((_, i) => i !== a && i !== b), [...groups[a], ...groups[b]]];
  }
  for (const group of groups) glow(middle(group), .55 + group.length * .28);
}

/** Floor, wall and skirting. A garden has a hedge instead of skirting. */
export const rooms: Record<Design['room'], [string, string, string?]> = { light: ['#c3b3a3', '#e3dcd4', '#f3efea'], dark: ['#574436', '#4b4244', '#5d5253'], garden: ['#7f9a58', '#cfe0ea'] };
/** The room around it. */
export function surround(kind: Design['room'], reach: number, floor: number, evening: boolean, next: () => number, show: Show) {
  const room = made.hall(reach, floor);
  const [ground, wall, trim] = rooms[kind];
  show(room.floor, { kind: 'plain', color: toLinear(ground), rough: kind === 'garden' ? .95 : .38, shine: kind === 'garden' ? .03 : .35, shadow: false, ...(kind === 'garden' ? { grain: .5, scale: .25 } : {}) });
  show(room.wall, { kind: 'plain', color: toLinear(evening && kind === 'garden' ? '#66789c' : wall), rough: .9, shadow: false });
  if (trim) show(room.skirting, { kind: 'plain', color: toLinear(trim), rough: .7, shadow: false });
  // A hedge.
  else {
    show(made.box(1100, 56, 10, [0, floor + 28, -66]), { ...flora.moss, shadow: false });
    const leaves: number[] = [];
    for (let y = 3; y < 62; y += 7.5) for (let x = -520; x < 520; x += 8.5) leaves.push(...place([x + next() * 6, floor + y + next() * 4, -61 + next() * 3], made.lean((next() - .5) * .9, next() * .8, 1), next() * 6.28, mix(9, 14, next())));
    show(made.tuft(), { kind: 'plain', color: [.05, .095, .03], rough: .7, shine: .12, shadow: false }, leaves);
  }
}
