/** Arches, seats, pillars, candles and the room itself. Sizes are in inches. The floor is at 0 and the front faces +z. */
import { add, mix, times, unit, type Vec } from './math';
import { ball, curve, join, rod, sheet } from './shapes';
import type { Shape } from './engine';

const circle = Math.PI * 2;
type Flat = [x: number, y: number];
export type Path = (t: number) => Vec;

/** Points spaced evenly along a line of corners. */
function along(points: readonly Flat[], closed = false) {
  const list = closed ? [...points, points[0]] : points;
  const far = [0];
  for (let i = 1; i < list.length; i++) far.push(far[i - 1] + Math.hypot(list[i][0] - list[i - 1][0], list[i][1] - list[i - 1][1]));
  const long = far[far.length - 1];
  return { long, at(t: number): Flat {
    const goal = Math.min(1, Math.max(0, t)) * long;
    let i = 1;
    while (i < far.length - 1 && far[i] < goal) i++;
    const part = (goal - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [mix(list[i - 1][0], list[i][0], part), mix(list[i - 1][1], list[i][1], part)];
  } };
}
/** Up one side, over a half circle and down the other. */
export const archLine = (width: number, height: number, foot = 0): Flat[] => {
  const r = width / 2;
  return [[-r, foot], ...Array.from({ length: 41 }, (_, i): Flat => [-Math.cos(i / 40 * Math.PI) * r, height - r + Math.sin(i / 40 * Math.PI) * r]), [r, foot]];
};
export const squareLine = (width: number, height: number): Flat[] => [[-width / 2, 0], [-width / 2, height], [width / 2, height], [width / 2, 0]];
/** A full ring, starting at the bottom and going up the left side. */
export const ringLine = (width: number, lift = 1.5): Flat[] => Array.from({ length: 73 }, (_, i): Flat => [-Math.sin(i / 72 * circle) * width / 2, lift + width / 2 - Math.cos(i / 72 * circle) * width / 2]);
export const pathOf = (line: readonly Flat[], x = 0, z = 0): { path: Path; long: number } => {
  const { at, long } = along(line);
  return { long, path: t => { const [px, py] = at(t); return [x + px, py, z]; } };
};

/** A solid cut from an outline, with softly rounded edges. The outline must be visible all around from its middle. */
export function slab(outline: readonly Flat[], deep: number, z = 0, x = 0, soft = Math.min(1.5, deep / 2), puff = 0): Shape {
  const { at } = along(outline, true);
  const xs = outline.map(point => point[0]);
  const ys = outline.map(point => point[1]);
  const [cx, cy] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  const steps: [out: number, z: number][] = [[Infinity, -deep / 2], [soft * 2.5, -deep / 2], [soft, -deep / 2], [soft * .3, -deep / 2 + soft * .3], [0, -deep / 2 + soft], [0, deep / 2 - soft], [soft * .3, deep / 2 - soft * .3], [soft, deep / 2], [soft * 2.5, deep / 2 + puff * .5], [soft * 5, deep / 2 + puff], [Infinity, deep / 2 + puff]];
  return sheet(120, steps.length - 1, (u, v) => {
    const [px, py] = at(u);
    const [inset, zz] = steps[Math.round(v * (steps.length - 1))];
    const far = Math.hypot(px - cx, py - cy);
    const share = Math.max(0, 1 - inset / far);
    return { at: [x + cx + (px - cx) * share, cy + (py - cy) * share, z + zz], uv: [0, 9] };
  });
}
export const box = (wide: number, high: number, deep: number, [x, y, z]: Vec, soft = .5) =>
  slab([[-wide / 2, y - high / 2], [-wide / 2, y + high / 2], [wide / 2, y + high / 2], [wide / 2, y - high / 2]], deep, z, x, soft);
/** A soft, stuffed shape: nearly a box, but rounded everywhere. */
export function cushion(wide: number, high: number, deep: number, [x, y, z]: Vec, square = .32): Shape {
  const shape = (value: number) => Math.sign(value) * Math.abs(value) ** square;
  return sheet(56, 28, (u, v) => {
    const [a, b] = [-u * circle, v * Math.PI];
    return { at: [x + shape(Math.sin(b)) * shape(Math.cos(a)) * wide / 2, y + shape(Math.cos(b)) * high / 2, z + shape(Math.sin(b)) * shape(Math.sin(a)) * deep / 2], uv: [0, 9] };
  });
}
/** Anything turned on a wheel: `outline` runs from the top down, as [half width, height]. */
export function turned(outline: readonly Flat[], round = 40): Shape {
  return sheet(round, outline.length - 1, (u, v) => {
    const [r, y] = outline[Math.round(v * (outline.length - 1))];
    return { at: [Math.cos(-u * circle) * r, y, Math.sin(-u * circle) * r], uv: [0, 9] };
  });
}

/** The metal arch behind the couple, with flat feet. */
export function frame(line: readonly Flat[], z: number): Shape {
  const { path } = pathOf(line, 0, z);
  const xs = line.filter(([, y]) => y < 4).map(point => point[0]);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  return join([rod(path, .8, 160, 10), ...[left, right].map(x => box(3, .5, 22, [x, .25, z]))]);
}

export type Seat = { cloth: Shape; frame: Shape };
/** A low sofa with a curved back, about five and a half feet wide. */
export function sofa(z: number): Seat {
  const [wide, crest] = [66, 40];
  const back: Flat[] = [[-wide / 2 + 3, 10], [-wide / 2 + 2, 26], ...Array.from({ length: 31 }, (_, i): Flat => {
    const t = i / 30 * 2 - 1;
    return [t * (wide / 2 - 2), 30 + (crest - 30) * (Math.cos(t * Math.PI) * .5 + .5) ** .8];
  }), [wide / 2 - 2, 26], [wide / 2 - 3, 10]];
  const arm = (x: number) => join([cushion(7.5, 17, 27, [x, 16.5, z + 1], .4), cushion(9.5, 8, 28.5, [x, 24.5, z + 1], .7)]);
  const rail = back.slice(1, -1).map(([x, y]): Vec => [x, y + .4, z - 9]);
  return {
    cloth: join([
      slab(back, 7, z - 11, 0, 2.6, 1.2), cushion(wide - 6, 10, 27, [0, 11.5, z + 1], .16),
      ...[-1, 1].flatMap(way => [cushion(27.5, 8, 26, [way * 13.7, 18.5, z + 2.5], .3), cushion(17, 15, 7, [way * 19, 29, z - 4], .45), arm(way * (wide / 2 - 2))]),
    ]),
    frame: join([
      rod(curve(rail), .55, 90, 8), rod(t => [mix(-wide / 2 + 2, wide / 2 - 2, t), 6.6, z + 14.6], .6, 8, 8),
      ...[-1, 1].flatMap(x => [-1, 1].map(deep => rod(t => [x * (wide / 2 - 5 + t * 1.5), 7 - t * 7, z + 1 + deep * 12], t => 1.3 - t * .6, 4, 10))),
    ]),
  };
}
/** One tall chair with an arched back. */
export function chair(x: number, z: number, tall = 54): Seat {
  const back = archLine(21, tall, 16);
  const trim = pathOf(archLine(22.5, tall + .8, 1), x, z - 9.5).path;
  return {
    cloth: join([slab(back, 4, z - 10, x, 1.8, 1.3), cushion(22, 6, 22, [x, 18.5, z + 1.5], .28)]),
    frame: join([
      rod(trim, .75, 80, 9), box(22.5, 2, 22, [x, 14.8, z + 1.5], .6),
      ...[-1, 1].flatMap(way => [
        rod(t => [x + way * 10, 14.5 - t * 14.5, z + 11.5 + t * .6], t => 1.05 - t * .45, 4, 10),
        rod(curve([[x + way * 11.2, 29, z - 9], [x + way * 12, 28.5, z], [x + way * 11.8, 27.5, z + 8], [x + way * 11, 22, z + 10.5], [x + way * 10.6, 15.5, z + 9]]), .75, 24, 8),
      ]),
    ]),
  };
}

/** A round pillar, one inch tall and one wide, to be stretched. */
export const pillar = (): Shape => turned([[0, 1], [.485, 1], [.5, .99], [.5, .01], [.5, 0]]);
/** An open glass cylinder with a thick foot, one inch tall and one wide. */
export const glass = (): Shape => turned([[.47, .02], [.475, 1], [.5, 1], [.5, .015], [.47, 0], [0, 0]], 28);
export const flame = (): Shape => turned([[0, 1], [.12, .8], [.3, .5], [.4, .28], [.33, .1], [0, 0]], 12);
export const bead = (): Shape => ball([0, 0, 0], [1, 1, 1], 10, 7);
export const balloon = (): Shape => join([
  turned([[0, 1], ...Array.from({ length: 13 }, (_, i): Flat => { const a = (i + 1) / 14 * Math.PI; return [Math.sin(a) * (1 - .1 * Math.max(0, -Math.cos(a))), Math.cos(a) * (Math.cos(a) < 0 ? 1.14 : 1)]; }), [.05, -1.15], [.1, -1.24], [0, -1.22]], 26),
]);
/** A light wire hung between two points. */
export const strand = (from: Vec, to: Vec, sag: number): Path => t => { const at = add(times(from, 1 - t), to, t); return [at[0], at[1] - sag * (1 - (2 * t - 1) ** 2), at[2]]; };

/** Carpet laid from the seats to the front, down over the edge of a raised stage. */
export function carpet(wide: number, back: number, edge: number, front: number, drop: number): Shape {
  const line: Flat[] = drop ? [[back, .25], [edge - .4, .25], [edge + .35, -.4], [edge + .5, -drop + .5], [edge + 1.2, -drop + .25], [front, -drop + .25]] : [[back, .25], [front, .25]];
  return sheet(1, line.length - 1, (u, v) => { const [z, y] = line[Math.round(v * (line.length - 1))]; return { at: [(u - .5) * wide, y, z], uv: [0, 9] }; });
}
/** The hall: a floor and a plain wall behind the stage, wide enough to stay behind it from every side. */
export function hall(reach: number, floor: number): { floor: Shape; wall: Shape; skirting: Shape } {
  const upright = (from: number, to: number, z: number) => sheet(1, 1, (u, v) => ({ at: [(u - .5) * reach * 40, mix(from, to, v), z], uv: [0, 9] }));
  return {
    floor: sheet(1, 1, (u, v) => ({ at: [(u - .5) * reach * 30, floor, (v - .5) * reach * 30], uv: [(u - .5) * reach * 30, 9] })),
    wall: upright(floor + reach * 9, floor, -62), skirting: upright(floor + 6, floor, -61.2),
  };
}
export const lean = (x: number, y: number, z: number): Vec => unit([x, y, z]);

/** A heart on its point, starting at the bottom and going up the left side. */
export const heartLine = (width: number, lift = 1.5): Flat[] => Array.from({ length: 73 }, (_, i): Flat => {
  const a = i / 72 * circle;
  return [-(Math.sin(a) ** 3) * width / 2, lift + (heartHigh(Math.PI - a) - heartHigh(Math.PI)) * width / 32];
});
const heartHigh = (a: number) => 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
export const hexagonLine = (width: number, lift = .8): Flat[] => {
  const [r, h] = [width / 2, width * .433];
  return [[0, lift], [-r / 2, lift], [-r, lift + h], [-r / 2, lift + 2 * h], [r / 2, lift + 2 * h], [r, lift + h], [r / 2, lift], [0, lift]];
};
/** A panel with a rippled edge, like a row of soft waves up and over. */
export const wavyLine = (width: number, height: number, waves: number): Flat[] => {
  const { at, long } = along(archLine(width - 5, height - 2.5));
  return Array.from({ length: 241 }, (_, i): Flat => {
    const t = i / 240;
    const [x, y] = at(t);
    const [bx, by] = at(t - .004);
    const [ax, ay] = at(t + .004);
    const far = Math.hypot(ax - bx, ay - by) || 1;
    const out = Math.abs(Math.sin(t * waves * Math.PI)) * Math.min(3.4, long / waves * .3);
    return [x - (ay - by) / far * out, Math.max(0, y + (ax - bx) / far * out)];
  });
};
/** The lowest and highest point of an outline straight above each place. */
export function reachOf(line: readonly Flat[]) {
  const closed = [...line, line[0]];
  return (x: number): [number, number] => {
    let [low, high] = [Infinity, -Infinity];
    for (let i = 1; i < closed.length; i++) {
      const [[ax, ay], [bx, by]] = [closed[i - 1], closed[i]];
      if (x < Math.min(ax, bx) || x > Math.max(ax, bx)) continue;
      const ys = ax === bx ? [ay, by] : [mix(ay, by, (x - ax) / (bx - ax))];
      low = Math.min(low, ...ys); high = Math.max(high, ...ys);
    }
    return high < low ? [0, 0] : [low, high];
  };
}
/** Whether a place is inside an outline. */
export const inside = (line: readonly Flat[], x: number, y: number) => {
  let odd = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) {
    const [[ax, ay], [bx, by]] = [line[i], line[j]];
    if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) odd = !odd;
  }
  return odd;
};

/** A few small leaves pointing every way, for hedges. About one unit across. */
export const tuft = (): Shape => join(Array.from({ length: 7 }, (_, i) => {
  const [a, up] = [i * 2.4, .25 + (i % 3) * .3];
  const way: Vec = unit([Math.cos(a), up * 1.6, Math.sin(a)]);
  const side: Vec = unit([-Math.sin(a), .2, Math.cos(a)]);
  return sheet(2, 3, (u, v) => {
    const wide = [.02, .2, .17, .01][Math.round(v * 3)] * (u * 2 - 1);
    const at = add(times(way, v * .62), side, wide);
    return { at: [at[0], at[1] - Math.abs(u * 2 - 1) * .05 - v * v * .1, at[2]], uv: [0, 9] };
  });
}));
/** A flat sequin, facing up. */
export const sequin = (): Shape => sheet(8, 1, (u, v) => ({ at: [Math.cos(-u * circle) * .5 * (1 - v), 0, Math.sin(-u * circle) * .5 * (1 - v)], uv: [0, 9] }));
/** A flat sheet for words. Its own measurements travel with it, so the words land in the right place. */
export const plate = (wide: number, high: number): Shape => sheet(1, 1, (u, v) => ({ at: [(u - .5) * wide, (.5 - v) * high, 0], uv: [(u - .5) * wide, (.5 - v) * high] }));

/** One grand chair with a crested, buttoned back. */
export function throne(z: number): Seat & { buttons: Vec[] } {
  const back: Flat[] = [[-13, 18], [-14.5, 50], [-13.5, 58], [-9, 62], [-5, 66], [0, 71], [5, 66], [9, 62], [13.5, 58], [14.5, 50], [13, 18]];
  const trim = curve(back.map(([x, y]): Vec => [x * 1.09, y + (y > 40 ? 1.4 : 0), z - 10.5]));
  const buttons = [0, 1, 2, 3, 4].flatMap(row => Array.from({ length: row % 2 ? 2 : 3 }, (_, i): Vec => [(i - (row % 2 ? .5 : 1)) * 8, 30 + row * 6.4, z - 7.4]));
  return {
    buttons,
    cloth: join([slab(back, 5, z - 10.5, 0, 2, 1.1), cushion(29, 8, 25, [0, 19, z + 2], .3), ...[-1, 1].map(way => cushion(5, 4, 17, [way * 15.5, 31.5, z], .6))]),
    frame: join([
      rod(trim, 1.25, 120, 10), box(31, 4.5, 26, [0, 13.4, z + 1.5], 1.2), ball([0, 73.6, z - 10.5], [2.2, 2.6, 1.6], 16, 10),
      ...[-1, 1].flatMap(way => [
        ball([way * 14.8, 61, z - 10.5], [1.8, 2.2, 1.6], 14, 9), rod(curve([[way * 15.4, 29, z - 9], [way * 15.8, 29.6, z], [way * 15.6, 29.4, z + 9], [way * 15.4, 25, z + 12], [way * 15, 14, z + 12]]), 1.15, 30, 9),
        ...[-1, 1].map(deep => turnedAt([[0, 12], [2.2, 11.6], [2.3, 9.5], [1.2, 8], [1.9, 5], [1, 1.6], [1.5, .6], [0, 0]], way * 13, z + 1.5 + deep * 10.5)),
      ]),
    ]),
  };
}
const turnedAt = (outline: readonly Flat[], x: number, z: number): Shape => {
  const shape = turned(outline, 18);
  for (let i = 0; i < shape.position.length; i += 3) { shape.position[i] += x; shape.position[i + 2] += z; }
  return shape;
};
/** A wicker chair with a tall fan for a back. */
export function peacock(z: number): Seat {
  const rim = (t: number, share: number): Vec => {
    const a = mix(-.32, Math.PI + .32, t);
    return [Math.cos(a) * 24 * share, 21 + (Math.sin(a) * 37 + 6) * share, z - 9 - 5 * share + Math.abs(Math.cos(a)) * 9 * share];
  };
  const base = (t: number, turn: number): Vec => { const a = turn + t * 1.5; const r = mix(13.5, 9, Math.sin(t * Math.PI)); return [Math.cos(a) * r, 16 * (1 - t), z + Math.sin(a) * r]; };
  const hoop = (y: number, r: number): Path => t => [Math.cos(t * circle) * r, y, z + Math.sin(t * circle) * r];
  return {
    cloth: cushion(25, 5, 23, [0, 19, z + 1], .55),
    frame: join([
      rod(t => rim(t, 1), 1.15, 70, 8), rod(t => rim(t, .94), .5, 60, 6), ...[.78, .6, .42, .26].map(share => rod(t => rim(t, share), .42, 50, 6)),
      ...Array.from({ length: 33 }, (_, i) => rod(t => rim(i / 32, mix(.1, 1, t)), .3, 8, 5)),
      ...Array.from({ length: 24 }, (_, i) => rod(t => base(t, i / 24 * circle), .34, 9, 5)), ...Array.from({ length: 24 }, (_, i) => rod(t => { const [x, y, d] = base(t, i / 24 * circle); return [-x, y, d]; }, .34, 9, 5)),
      rod(hoop(16.5, 13.5), 1.1, 40, 8), rod(hoop(.9, 13.5), .9, 40, 8), rod(hoop(8, 9.4), .7, 40, 7), turnedAt([[0, 17.4], [13, 17.2], [13, 16.4], [0, 16.2]], 0, z),
      ...[-1, 1].map(way => rod(curve([[way * 21, 33, z - 9], [way * 20, 29.5, z + 2], [way * 16, 26, z + 10], [way * 13.4, 17, z + 6]]), .9, 24, 8)),
    ]),
  };
}
/** A tall stand with five arms. Returns where its candles go. */
export function candelabra(x: number, z: number, high = 56): { stand: Shape; tips: Vec[] } {
  const arms = [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2 + .5; return [Math.cos(a), Math.sin(a)]; });
  const tips: Vec[] = [[x, high + 5, z], ...arms.map(([c, s]): Vec => [x + c * 8.5, high + .6, z + s * 8.5])];
  return { tips, stand: join([
    turnedAt([[0, high + 4.6], [1.5, high + 4.4], [.7, high + 3.6], [.6, high - 6], [1.6, high - 7.5], [.7, high - 9], [.6, high * .5 + 2], [1.5, high * .5], [.6, high * .5 - 2], [.7, 7], [2, 5.4], [1, 4], [6.4, 1], [6.6, .2], [0, 0]], x, z),
    ...arms.map(([c, s]) => rod(curve([[x, high - 7, z], [x + c * 4, high - 9.5, z + s * 4], [x + c * 8, high - 6, z + s * 8], [x + c * 8.5, high, z + s * 8.5]]), .42, 20, 7)),
    ...tips.slice(1).map(([a, b, c]) => turnedAt([[0, b], [1.6, b], [1.3, b - .7], [.4, b - 1.2], [0, b - 1.3]], a, c)),
  ]) };
}
/** A box lantern: four posts, a peaked roof and a ring. */
export function lantern(x: number, z: number, wide: number, high: number): Shape {
  const w = wide / 2;
  const top = high * .74;
  return join([
    box(wide + 1.4, .9, wide + 1.4, [x, .5, z], .3), box(wide + 1.4, .9, wide + 1.4, [x, top, z], .3),
    ...[-1, 1].flatMap(a => [-1, 1].map(b => box(.7, top, .7, [x + a * w, top / 2, z + b * w], .15))),
    turnedAt([[0, high * .93], [w * .28, high * .92], [w * .4, high * .86], [w * 1.12, top + .4], [w * 1.12, top], [0, top]], x, z),
    rod(t => [x + Math.cos(t * circle) * wide * .16, high * .97 + Math.sin(t * circle) * wide * .16, z], .28, 24, 6),
  ]);
}
/** Two rings of lights on chains, with strings of glass beads. */
export function chandelier(y: number, z: number, up: number): { metal: Shape; tips: Vec[]; beads: Vec[] } {
  const tiers = [[17, 0, 10], [9.5, 8, 6]] as const;
  const around = (count: number, r: number, high: number, shift = 0) => Array.from({ length: count }, (_, i): Vec => { const a = (i + shift) / count * circle; return [Math.cos(a) * r, high, z + Math.sin(a) * r]; });
  return {
    tips: tiers.flatMap(([r, lift, count]) => around(count, r, y + lift + 1.2)),
    beads: tiers.flatMap(([r, lift, count]) => around(count * 3, r, y + lift).flatMap(([x, high, deep], i) => Array.from({ length: 5 + (i % 3) * 2 }, (_, k): Vec => { const t = k / 9; return [x * (1 - t * .75), high - 1.4 - k * 1.25, z + (deep - z) * (1 - t * .75)]; }))),
    metal: join([
      ...tiers.map(([r, lift]) => rod(t => [Math.cos(t * circle) * r, y + lift, z + Math.sin(t * circle) * r], .75, 60, 8)),
      ...around(4, 17, y).map(from => rod(t => [from[0] * (1 - t), mix(y, y + 19, t), mix(from[2], z, t)], .22, 6, 5)), rod(t => [0, mix(y + 6, up, t), z], .3, 3, 6), ball([0, y + 19, z], [1.6, 1.6, 1.6], 14, 9),
    ]),
  };
}
/** An easel with a ledge, facing the guests. */
export function easel(x: number, z: number, high: number): Shape {
  return join([...[-1, 1].map(way => rod(t => [x + way * mix(2, 13, t), high * (1 - t), z + t * 5], .75, 4, 8)), rod(t => [x, high * (1 - t), mix(z, z - 15, t)], .7, 4, 8), box(28, 1.2, 3, [x, 26.6, z + 5], .3), rod(t => [x + mix(-7, 7, t), high * .52, z + 2.2], .55, 3, 7)]);
}
/** Three round tiers on a small stand. */
export const cake = (): Shape => join([...[[8, 5, 0], [5.8, 5, 5], [3.8, 4.4, 10]].map(([r, tall, y]) => turned([[0, y + tall], [r - .5, y + tall], [r - .12, y + tall - .14], [r, y + tall - .5], [r, y], [0, y]]))]);
/** One loose petal, about one unit long. */
export const petalShape = (): Shape => sheet(4, 4, (u, v) => { const w = Math.sin(Math.PI * (v * .8 + .15)) ** .7 * .42; const x = (u * 2 - 1) * w; return { at: [x, x * x * .8 + (v - .5) ** 2 * .7, v - .5], uv: [0, 9] }; });
/** Two paper wings, half open, facing up. */
export const butterfly = (): Shape => join([-1, 1].flatMap(way => [[.62, .5, .24], [.44, -.34, .2]].map(([long, turn, wide]) => sheet(4, 6, (u, v) => {
  const [r, side] = [v * long, (u * 2 - 1) * Math.sin(Math.PI * Math.min(1, v * .86 + .06)) ** .8 * wide];
  const [x, z] = [r * Math.cos(turn) - side * Math.sin(turn), r * Math.sin(turn) + side * Math.cos(turn)];
  return { at: [way * x, x * .75, -z], uv: [0, 9] };
}))));
/** Half the width of an outline at each height, for an outline centered on 0. */
export function widthOf(line: readonly Flat[]) {
  return (y: number) => {
    let wide = 0;
    for (let i = 1; i < line.length; i++) {
      const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
      if (y < Math.min(ay, by) || y > Math.max(ay, by)) continue;
      wide = Math.max(wide, ...(ay === by ? [ax, bx] : [mix(ax, bx, (y - ay) / (by - ay))]).map(Math.abs));
    }
    return wide;
  };
}
/** Tall rounded panels spread like a fan, the longest in the middle. */
export function fan(high: number, wide: number): { line: Flat[]; z: number }[] {
  return Array.from({ length: 9 }, (_, i) => {
    const way = i - 4;
    const [a, long] = [way * .235, high * (1 - Math.abs(way) * .035) * (Math.abs(way) > 2 ? Math.min(1, wide / high) : 1)];
    return { z: -5 - Math.abs(way) * 1.5, line: archLine(high * .25, long, long * .12).map(([x, y]): Flat => [x * (.35 + .65 * y / long) * Math.cos(a) + y * Math.sin(a), Math.max(0, y * Math.cos(a) - x * (.35 + .65 * y / long) * Math.sin(a))]) };
  });
}
/** A screen of interlaced eight-pointed stars inside an arch. */
export function screen(line: readonly Flat[], z: number, step = 11): Shape {
  const xs = line.map(point => point[0]);
  const top = Math.max(...line.map(point => point[1]));
  const half = Math.max(...xs);
  const bars: Shape[] = [];
  const bar = (a: Flat, b: Flat) => {
    // Cut into short lengths, so the pattern ends where the arch does.
    for (let i = 0; i < 4; i++) {
      const [from, to] = [i / 4, (i + 1) / 4].map(t => [mix(a[0], b[0], t), mix(a[1], b[1], t)] as Flat);
      if (inside(line, ...from) && inside(line, ...to)) bars.push(rod(t => [mix(from[0], to[0], t), mix(from[1], to[1], t), z], .36, 1, 5));
    }
  };
  const r = step * .5;
  for (let y = r; y < top; y += step) for (let x = -Math.ceil(half / step) * step; x <= half; x += step) {
    // Two squares, one turned, make each star. Its points touch the next one.
    for (const turn of [0, Math.PI / 4]) for (let k = 0; k < 4; k++) {
      const spot = (n: number): Flat => { const a = turn + n * Math.PI / 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
      bar(spot(k), spot(k + 1));
    }
  }
  return join(bars);
}
/** A long, low sofa with a wave along its back. */
export function chaise(z: number): Seat {
  const wide = 78;
  const back: Flat[] = [[-wide / 2 + 2, 11], ...Array.from({ length: 41 }, (_, i): Flat => { const t = i / 40 * 2 - 1; return [t * (wide / 2 - 1), 26.5 + 6 * Math.abs(t) ** 1.6 - 7 * Math.max(0, Math.abs(t) - .9) / .1 + 2.6 * Math.cos(t * Math.PI * 1.1)]; }), [wide / 2 - 2, 11]];
  return {
    cloth: join([
      slab(back, 7, z - 10, 0, 3, 1.2), cushion(wide - 5, 9, 29, [0, 15.5, z + 1.5], .34),
      ...[-1, 1].flatMap(way => [cushion(8, 17, 22, [way * (wide / 2 - 3), 20.5, z - 1], .75), cushion(15, 15, 6, [way * 25, 27.5, z - 3.5], 1)]),
    ]),
    frame: join([rod(t => [mix(-wide / 2 + 6, wide / 2 - 6, t), 10.6, z + 15], .5, 6, 8), ...[-1, 0, 1].flatMap(x => [-1, 1].map(deep => rod(t => [x * (wide / 2 - 8 + t), 11 - t * 11, z + 1.5 + deep * 11], t => .8 - t * .35, 4, 9)))]),
  };
}
/** The part of a ring where a crescent opens, as shares of the way around from the bottom. */
export const moonGap = [.56, .80] as const;
/** A crescent, open at the upper right. */
export function moonLine(width: number, lift = 1.5): Flat[] {
  const r = width / 2;
  const middle = lift + r;
  const on = (t: number): Flat => [-Math.sin(t * circle) * r, middle - Math.cos(t * circle) * r];
  const mid = on((moonGap[0] + moonGap[1]) / 2);
  const [cx, cy] = [mid[0] * .32, middle + (mid[1] - middle) * .32];
  const angle = ([x, y]: Flat) => Math.atan2(y - cy, x - cx);
  const [from, to] = [on(moonGap[0]), on(moonGap[1])];
  const inner = Math.hypot(from[0] - cx, from[1] - cy);
  // Back around the far side, from the upper tip to the lower one.
  const [start, end] = [angle(from), angle(to) + circle];
  return [...Array.from({ length: 61 }, (_, i) => on(moonGap[1] - 1 + i / 60 * (1 - moonGap[1] + moonGap[0]))), ...Array.from({ length: 61 }, (_, i): Flat => { const a = mix(start, end, i / 60); return [cx + Math.cos(a) * inner, cy + Math.sin(a) * inner]; })];
}
/** The open circle a crescent curls around. */
export const moonHollow = (width: number, lift = 1.5): Flat[] => {
  const r = width / 2;
  const a = (moonGap[0] + moonGap[1]) / 2 * circle;
  const [cx, cy] = [-Math.sin(a) * r * .32, lift + r - Math.cos(a) * r * .32];
  return Array.from({ length: 72 }, (_, i): Flat => [cx + Math.sin(i / 72 * circle) * r * .79, cy + Math.cos(i / 72 * circle) * r * .79]);
};
/** A soft fabric bow with long tails, one unit from the knot to the end of a loop. */
export const bow = (): Shape => join([-1, 1].flatMap(way => [
  sheet(28, 8, (u, v) => {
    const a = u * circle;
    const open = Math.sin(a / 2) ** .7;
    return { at: [way * (1 - Math.cos(a)) / 2, (v - .5) * mix(.16, .66, open) + open * .08 + Math.sin(v * 9) * .012, Math.sin(a) * .2 * (1 + .3 * Math.sin(v * 3.14)) + .04], uv: [0, 9] };
  }),
  sheet(8, 20, (u, v) => ({ at: [way * (.06 + v * .42 + (u - .5) * mix(.14, .40, v)), -.05 - v * 1.75 - Math.abs(u - .5) * .22 * v, .05 + Math.sin(v * 5 + u * 2) * .05], uv: [0, 9] })),
]).concat(ball([0, 0, .08], [.13, .15, .12], 14, 10)));
/** A round, buttoned ottoman. */
export const pouf = (): Shape => turned([[0, 16.4], [5, 16.2], [8.6, 15], [9.9, 12.6], [9.8, 10.8], [10.1, 8], [9.8, 3], [8.8, 1.4], [0, 1.2]], 44);
