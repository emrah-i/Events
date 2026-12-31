/** Plates, napkins, chairs, vases and small things for a guest table. Sizes are in inches. Each stands on y = 0, facing a guest at +z. */
import type { Shape } from './engine';
import { archLine, box, cushion, slab, turned } from './furniture';
import { ease, mix, type Vec } from './math';
import { ball, curve, join, rod, sheet } from './shapes';

const circle = Math.PI * 2;
/** Moves a shape. */
export const moved = (shape: Shape, [x, y, z]: Vec): Shape => ({ ...shape, position: shape.position.map((value, i) => value + [x, y, z][i % 3]) });

export const charger = () => turned([[0, .35], [4.6, .35], [5, .5], [6.3, .75], [6.5, .7], [6.4, .55], [5, .1], [0, 0]], 48);
export const plate = () => turned([[0, .3], [3.3, .3], [3.7, .45], [4.9, .85], [5.05, .8], [4.9, .65], [3.4, 0], [0, 0]], 44);
/** Beads around the edge of a charger. */
export const chargerBeads = (): Vec[] => Array.from({ length: 52 }, (_, i) => [Math.cos(i / 52 * circle) * 6.4, .72, Math.sin(i / 52 * circle) * 6.4]);
export const goblet = () => turned([[1.35, 7.4], [1.42, 7.4], [1.62, 6.2], [1.55, 4.8], [1, 3.9], [.2, 3.5], [.17, 1.2], [.3, .4], [1.35, .12], [1.4, 0], [0, 0]], 24);
export const fork = () => join([rod(t => [0, .3 + .25 * Math.sin(t * 3), mix(3.6, -1.2, t)], t => mix(.24, .13, t), 10, 6), box(.75, .14, 1.1, [0, .3, -1.7], .06), ...[-.28, 0, .28].map(x => rod(t => [x, .3 + .18 * t, mix(-2.1, -3.7, t)], .075, 4, 5))]);
export const knife = () => join([rod(t => [0, .3, mix(3.6, .3, t)], .22, 6, 6), box(.62, .1, 4.4, [0, .3, -1.8], .05)]);

/** A long fold, laid down the middle of the plate and over its edge. */
export const napkinFlat = () => join([box(3.5, .42, 9.4, [0, .25, .6], .2), box(3.35, .3, 8.6, [0, .6, .25], .14)]);
/** Gathered in the middle by a ring, open at both ends. */
export const napkinRing = (): { cloth: Shape; ring: Shape } => ({
  cloth: join([0, 1].map(side => sheet(28, 24, (u, v) => {
    const along = v * 2 - 1;
    const wide = mix(.62, 2.7, ease(0, .85, Math.abs(along)));
    const wave = Math.cos(u * circle * 3.5) * mix(.28, .42, Math.abs(along));
    return { at: [(side ? .5 - u : u - .5) * 2 * wide, .75 + wave + (side ? -.22 : .05) + (1 - Math.abs(along)) * .2, along * 4.8], uv: [0, 9] };
  }))),
  ring: rod(t => [Math.cos(t * circle) * .86, .85 + Math.sin(t * circle) * .74, 0], .17, 30, 8),
});
/** Pleats standing up in a half circle. */
export const napkinFan = () => join([0, 1].map(side => sheet(96, 6, (u, v) => {
  const turn = ((side ? 1 - u : u) - .5) * 2.7;
  const r = mix(.5, 6.2, v);
  const fold = (Math.abs(((u * 12) % 1) * 2 - 1) - .5) * mix(.5, 1.15, v);
  return { at: [Math.sin(turn) * r, .3 + Math.cos(turn) * r * .98, fold - Math.cos(turn) * r * .16 + (side ? -.06 : .06)], uv: [0, 9] };
})));

/** The hall's own chair: slim posts, a barred back and a pad. */
export function hallChair(): { frame: Shape; pad: Shape } {
  const legs = [-1, 1].flatMap(x => [rod(t => [x * mix(7, 7.6, t), 17 * (1 - t), mix(-7, -7.6, t)], .52, 3, 8), rod(curve([[x * 7.6, 0, 8.6], [x * 7, 17, 7.2], [x * 6.9, 27, 7.8], [x * 7, 37, 9.4]]), .55, 16, 8)]);
  const bar = (y: number, z: number, r = .42) => rod(t => [mix(-7, 7, t), y, z], r, 2, 7);
  return {
    frame: join([...legs, bar(36.6, 9.3, .55), bar(33.6, 8.8), bar(24, 7.6), bar(9, 7.9), bar(9, -7.3), ...[-1, 1].map(x => rod(t => [x * 7.3, 7, mix(-7.3, 8, t)], .36, 2, 7)), ...[-4.2, -1.4, 1.4, 4.2].map(x => rod(t => [x, mix(24, 33.6, t), mix(7.6, 8.8, t)], .32, 3, 6)), box(15.6, 1, 15.4, [0, 16.9, 0], .4)]),
    pad: cushion(15.4, 2.6, 15.2, [0, 18.2, -.2], .24),
  };
}
/** A fitted cover, from the top of the back to the floor. */
export const chairCover = () => join([
  slab(archLine(16.6, 38, 14).map(([x, y]) => [x, y]), 3.2, 8.7, 0, 1.4), cushion(17, 4, 17, [0, 18, 0], .2),
  sheet(120, 10, (u, v) => {
    const a = u * circle;
    const [c, s] = [Math.cos(-a), Math.sin(-a)];
    const square = (value: number) => Math.sign(value) * Math.abs(value) ** .28;
    const out = 1 + v * .1 + Math.cos(a * 14) * .022 * v;
    return { at: [square(c) * 8.4 * out, mix(18.4, .4, v), square(s) * 8.6 * out + 1], uv: [0, 9] };
  }),
]);
/** A band around the chair's back. A bow goes behind it. */
export const sash = (cover: boolean) => sheet(80, 6, (u, v) => {
  const a = -u * circle;
  const square = (value: number) => Math.sign(value) * Math.abs(value) ** .3;
  const pinch = 2.6 - .8 * Math.max(0, Math.sin(-a)) ** 6;
  return { at: [square(Math.cos(a)) * (cover ? 8.8 : 7.9), 27 + (.5 - v) * 2 * pinch + Math.sin(u * 40) * .1, (cover ? 8.7 : 8.1) + square(Math.sin(a)) * (cover ? 2.2 : 1.1) + Math.sin(v * 18) * .13], uv: [0, 9] };
});

/** A wide bowl on a low foot. */
export const bowl = () => turned([[4.2, 4.9], [4.6, 5], [4.9, 4.6], [4.7, 3], [3.4, 1.4], [1.6, .9], [1.7, .5], [2.6, .15], [2.6, 0], [0, 0]], 44);
/** A tall slim stand that opens into a cup at the top. */
export const trumpet = (high: number) => turned([[0, high - .6], [3, high - .3], [3.4, high], [3.5, high - .1], [2.2, high - 2.6], [1, high - 6.5], [.55, high - 11], [.5, 7], [.8, 4], [2, 1.6], [4.4, .6], [4.7, .25], [4.7, 0], [0, 0]], 40);
/** A small bottle with a narrow neck, as [half width, height] for a bottle one inch tall. */
export const bottle = () => turned([[.075, 1], [.1, 1], [.085, .92], [.085, .72], [.17, .56], [.2, .4], [.2, .06], [.17, 0], [0, 0]], 24);
/** Water, or anything else that fills a glass: one inch tall and one wide. */
export const fill = () => turned([[0, 1], [.46, 1], [.46, 0], [0, 0]], 28);
/** A slim holder for a tall candle. */
export const holder = (high: number) => turned([[0, high], [.62, high], [.66, high - .7], [.25, high - 1], [.22, 1.4], [.5, .8], [1.7, .3], [1.75, 0], [0, 0]], 24);
export const taperCandle = () => turned([[0, 1], [.36, 1], [.42, .97], [.5, .02], [.5, 0]], 14);
/** A box tied with ribbon. */
export const favor = (): { box: Shape; ribbon: Shape } => ({
  box: join([box(2.4, 1.9, 2.4, [0, .95, 0], .08), box(2.55, .6, 2.55, [0, 1.85, 0], .08)]),
  ribbon: join([box(.42, 2.24, 2.62, [0, 1.12, 0], .04), box(2.62, 2.24, .42, [0, 1.12, 0], .04), ...[-1, 1].map(way => rod(t => [way * Math.sin(t * Math.PI) * (.5 + .5 * t), 2.2 + Math.sin(t * circle * .5) * .7 * t, Math.sin(t * circle) * .2], .1, 14, 6)), ball([0, 2.35, 0], [.2, .2, .2], 10, 6)]),
});
