/** Scatters real-sized flowers and greenery along arches, tables and floors. Sizes are in inches. */
import { colors, flowerOf, type AmountId, type Design, type ColorId, type FlowerId, type GreenId } from '../../shared/design';
import { random } from '../random';
import { colorIds, toLinear, type Mesh } from './assets';
import type { Shape, Surface } from './engine';
import type { Path } from './furniture';
import { add, clamp, cross, dot, mix, sub, times, unit, type Vec } from './math';
import { ball, place, rod, sheet } from './shapes';

/** Which models play each flower: [mesh, share of the blooms, size next to a round bloom]. */
const kinds: Record<FlowerId, readonly (readonly [Mesh, number, number])[]> = {
  rose: [['rose', .8, 1.02], ['bud', .2, .84]], 'garden-rose': [['garden', 1, 1.04]], peony: [['peonyb', .6, .92], ['peony', .4, 1.04]], hydrangea: [['hydrangea', 1, 1.04]],
  lisianthus: [['lisianthus', 1, 1]], ranunculus: [['ranunculus', 1, 1]], carnation: [['carnation', 1, 1.04]], dahlia: [['dahlia', 1, 1.04]], lily: [['lily', 1, 1.06]], orchid: [['orchid', 1, 1.04]],
};
/** Lead, supporting and accent flowers. */
const shares = [[1], [.62, .38], [.5, .3, .2]];
/** How long a sprig is, in inches, and how many there are next to the flowers. */
const sprigs: Record<Exclude<GreenId, 'none'>, readonly [long: number, many: number]> = { eucalyptus: [11, .62], ruscus: [10.5, .62], olive: [11, .62], fern: [10, .55], 'babys-breath': [7.5, .6] };
export const petal: Surface = { kind: 'petal', through: .32, depth: .06, shine: .1, rough: .6 };
export const leaf: Surface = { kind: 'petal', through: .3, depth: .04, shine: .3, rough: .5 };
/** The everyday tone of a petal color. */
export const toneOf = (id: ColorId) => toLinear(colors[id].tones[1]);
export const moss: Surface = { kind: 'plain', color: [.022, .040, .014], rough: .9, shine: .02, grain: .5, scale: .3 };

type Spot = { at: Vec; out: Vec };
/** Somewhere flowers can grow: a random place on its surface, about how big it is, and the greens underneath. */
export type Bed = { spot: (next: () => number) => Spot; area: number; under: Shape; /** A whole wall: bigger blooms packed closer, with little green. */ wall?: boolean; /** The height of the ground here. */ ground?: number };

/** A garland along a path. `thick` is its radius at each point, and 0 leaves a gap. `face` is where its flowers look. */
export function garland(path: Path, long: number, thick: (t: number) => number, face: Vec = [0, 0, 1]): Bed {
  const steps = 240;
  const sizes = Array.from({ length: steps }, (_, i) => Math.max(0, thick((i + .5) / steps)));
  const total = sizes.reduce((sum, value) => sum + value, 0);
  const around = (t: number) => {
    const ahead = unit(sub(path(Math.min(1, t + .004)), path(Math.max(0, t - .004))));
    const front = unit(sub(face, times(ahead, dot(face, ahead))));
    return [front, cross(ahead, front)] as const;
  };
  return {
    area: total / steps * long * 4.2,
    spot: next => {
      let goal = next() * total;
      let i = 0;
      while (i < steps - 1 && goal > sizes[i]) goal -= sizes[i++];
      const t = (i + next()) / steps;
      const [front, side] = around(t);
      const turn = (next() * 2 - 1) * 2.05;
      const out = add(times(front, Math.cos(turn)), side, Math.sin(turn));
      return { at: add(path(t), out, Math.max(.6, thick(t)) * mix(.72, 1.06, next())), out };
    },
    under: rod(path, t => { const r = thick(t); return r > 1.5 ? r * .56 : .01; }, 150, 9),
  };
}
/** A round arrangement, such as the one on a pillar. */
export function dome(center: Vec, [wide, tall, deep]: Vec, /** How far down it goes: -1 is all the way around. */ from = -.18): Bed {
  return {
    area: 4.6 * wide * (tall + deep) / 2 * (1 - from) / 1.18,
    spot: next => {
      const [a, up] = [next() * Math.PI * 2, mix(from, 1, next() ** .8)];
      const flat = Math.sqrt(1 - up * up);
      const way: Vec = [Math.cos(a) * flat, up, Math.sin(a) * flat];
      return { at: add(center, [way[0] * wide, way[1] * tall, way[2] * deep], mix(.8, 1.04, next())), out: unit([way[0] / wide, way[1] / tall, way[2] / deep]) };
    },
    under: ball(center, [wide * .7, tall * .7, deep * .7], 18, 10),
  };
}

/** Flowers from edge to edge, on a board. */
export const meadow = (wide: number, high: number, z: number): Bed => ({
  area: wide * high, wall: true,
  spot: next => ({ at: [(next() - .5) * (wide - 4), 2 + next() * (high - 4), z + next() * 1.6], out: unit([(next() - .5) * .5, (next() - .5) * .5, 1]) }),
  under: sheet(1, 1, (u, v) => ({ at: [(u - .5) * wide, (1 - v) * high, z - .6], uv: [0, 9] })),
});

export type Planted = { shape: Mesh; surface: Surface; copies: number[] }[];
const pack: Record<AmountId, number> = { 1: 1.14, 2: .9, 3: .8 };
/** Compared with a rough guess, so the real number stays under 2,600. Many small pieces hold more than the guess says, so they get less. */
const mostFlowers = (pieces: number) => Math.max(850, 1600 - pieces * 40);
/** Fills beds until no more flowers fit, then tucks greenery between them. */
export function plant(design: Pick<Design, 'seed' | 'parts' | 'amount' | 'green'>, beds: readonly Bed[]): { pieces: Planted; count: number } {
  const next = random(design.seed * 7 + 3);
  const pieces = new Map<Mesh, { shape: Mesh; surface: Surface; copies: number[] }>();
  const put = (shape: Mesh, surface: Surface, copy: number[]) => {
    if (!pieces.has(shape)) pieces.set(shape, { shape, surface, copies: [] });
    pieces.get(shape)!.copies.push(...copy);
  };
  const weights = shares[design.parts.length - 1];
  const usualWidth = design.parts.reduce((sum, part, i) => sum + flowerOf(part).width * weights[i], 0);
  // With every kind of flower piece at once, slightly bigger flowers cover the same space, so a phone can still draw them.
  const expected = beds.reduce((sum, bed) => sum + bed.area / (usualWidth * (bed.wall ? 1.34 * .8 : pack[design.amount])) ** 2, 0);
  const grow = Math.max(1, Math.sqrt(expected / mostFlowers(beds.length)));
  let count = 0;
  for (const bed of beds) {
    const { ground = 0 } = bed;
    const placed: { at: Vec; r: number }[] = [];
    const tries = bed.wall ? Math.round(bed.area * 1.1) : Math.min(9000, Math.round(bed.area * 9));
    for (let i = 0; i < tries; i++) {
      const { at, out } = bed.spot(next);
      // Bigger flowers go in first, while there is room.
      let pick = next();
      let index = 0;
      while (index < weights.length - 1 && pick > weights[index]) pick -= weights[index++];
      const part = design.parts[index];
      const r = flowerOf(part).width / 2 * mix(.86, 1.12, next()) * (bed.wall ? 1.34 : 1) * grow;
      if (at[1] - ground < r * .5) continue;
      const room = bed.wall ? .8 : pack[design.amount];
      if (placed.some(other => Math.hypot(other.at[0] - at[0], other.at[1] - at[1], other.at[2] - at[2]) < (other.r + r) * .8 * room)) continue;
      placed.push({ at, r });
      const models = kinds[part.flower];
      const model = models.length > 1 && next() > models[0][1] ? models[1] : models[0];
      const up = unit(add(add(out, [next() - .5, next() - .5, next() - .5], .55), [0, .12, .3]));
      put(model[0], petal, place(at, up, next() * 6.28, r * model[2], [colorIds.indexOf(part.color), mix(.9, 1.06, next()), mix(.93, 1.04, next()), 0]));
    }
    count += placed.length;
    if (design.green === 'none') continue;
    const [long, usual] = sprigs[design.green];
    const many = bed.wall ? .1 : usual;
    const flowersOnly = placed.length;
    for (let i = 0; i < flowersOnly * many * (design.amount === '1' ? 1.7 : 1); i++) {
      const { at, out } = bed.spot(next);
      const way = unit(add(add(out, [next() - .5, next() - .5, next() - .5], 1.5), [0, .15, 0]));
      const size = long * mix(.72, 1.1, next());
      const from = add(at, out, -clamp(size * .42, 0, 4));
      if (from[1] - ground < .2 || from[1] - ground + way[1] * size < .5) continue;
      put(design.green, leaf, place(from, way, next() * 6.28, size, [0, 1, mix(.85, 1.08, next()), 0]));
    }
  }
  return { pieces: [...pieces.values()], count };
}
