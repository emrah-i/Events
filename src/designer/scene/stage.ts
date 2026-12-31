/** Turns a design into a real, three-dimensional stage. Pure math, so it can be tested without a screen. */
import { canFill, canPrint, hasFlowers, isTable, isWall, lights, sizeOf, type Design, type MaterialId } from '../../shared/design';
import { random } from '../random';
import { toLinear, type Mesh } from './assets';
import * as cloth from './cloth';
import { mostPoints, type Camera, type Point, type Shape, type Surface } from './engine';
import * as flora from './flora';
import * as made from './furniture';
import { marquee } from './letters';
import { burnCandles, burnTapers, clear, drapery, fabricOf, metals, moodOf, paint, scale, shareLight, surround, tone, upholstery, warm, type Candle, type Piece, type Taper } from './kit';
import * as signs from './signs';
import type { Print } from './print';
import { add, cross, ease, mix, times, type Vec } from './math';
import { join, place, rod, still } from './shapes';

/** Where someone has turned the stage to (in radians), how close, and how far off the middle, as a share of the picture. */
export type Orbit = { turn: number; lift: number; zoom: number; x: number; y: number };
export const zooms = [1, 4] as const;
export const front: Orbit = { turn: 0, lift: .085, zoom: 1, x: 0, y: 0 };
/** Keeps the camera in the room: in front of the stage and above the floor. */
export function steady({ turn, lift, zoom, x, y }: Orbit): Orbit {
  const close = Math.min(zooms[1], Math.max(zooms[0], zoom));
  const slide = (value: number) => { const most = 1 - 1 / close; return Math.min(most, Math.max(-most, value)); };
  return { turn: Math.min(.8, Math.max(-.8, turn)), lift: Math.min(.6, Math.max(.05, lift)), zoom: close, x: slide(x), y: slide(y) };
}

export type { Piece };
export type Stage = { pieces: Piece[]; points: Point[]; mood: Vec; reach: number; center: Vec; /** Half the width of everything, and its height. */ wide: number; tall: number; /** Many flowers, so each one is drawn with fewer corners. */ light: boolean; flowers: number; /** Where the words are, with what they have to stay inside of and clear of. */ sign?: signs.Spot & { line: readonly [number, number][]; blocks: readonly signs.Block[]; low: number; /** Hung over the arch, because there was no room in it. */ above: boolean }; /** Where the camera starts, if not at the front. */ home?: Orbit };
export const meshesFor = (pieces: readonly Piece[]) => [...new Set(pieces.flatMap(piece => typeof piece.shape === 'string' ? [piece.shape] : []))];

const mixed = (color: Vec): Vec => [mix(color[0], 1, .25), mix(color[1], 1, .25), mix(color[2], 1, .25)];
const unitUp = (next: () => number): Vec => made.lean((next() - .5) * .8, .45 + next() * .5, .9);
/** Builds the stage. `evening` turns the room lights down, so candles and bulbs do the work. */
export function compose(design: Design, evening = false): Stage {
  const { width, height } = sizeOf(design);
  const has = (id: Design['extras'][number]) => design.extras.includes(id);
  const next = random(design.seed + 50);
  const pieces: Piece[] = [];
  const points: Point[] = [];
  const show = (shape: Shape | Mesh, surface: Surface, copies: number[] | Float32Array = still()) => { if (copies.length) pieces.push({ shape, surface, copies }); };
  const glow = (at: Vec, power: number, color = warm) => points.push({ at, power: times(color, power) });
  const floor = has('riser') ? -9 : 0;
  const half = width / 2;
  const edge = 62;
  const beds: ReturnType<typeof flora.garland>[] = [];
  const candles: Candle[] = [];
  const metal = metals[design.metal];
  const hang = (id: MaterialId) => fabricOf(id, design.fabric);
  const inkOf = (id: MaterialId): Surface => id === 'gold' ? metals.gold : { ...paint(tone(id)), shine: .4 };
  /** Printed gold is ink, not metal, so it stays dark enough to read. */
  const flatInk = (id: MaterialId): Surface => id === 'gold' ? paint([.42, .24, .06]) : inkOf(id);
  const lit = (id: Design['neon']): Vec => toLinear(lights[id].tone);
  /** Words on a flat sheet, facing the guests. */
  const write = (print: Print, surface: Surface, copies: number[] | Float32Array, grow = 1) => {
    const size = [print.wide * grow, print.high * grow] as const;
    pieces.push({ shape: made.plate(...size), copies, print: { ...print, wide: size[0], high: size[1] }, surface: { shadow: false, ...surface, print: { size: [size[0] / 2, size[1] / 2], words: size, ink: [1, 1, 1], cut: !surface.halo } } });
  };
  const at = (x: number, y: number, z: number) => place([x, y, z], [0, 1, 0]);

  // Behind: draping, from the rail down.
  if (isWall(design)) {
    if (design.drape === 'flowers') beds.push(flora.meadow(width, height, -25));
    if (design.drape === 'greenery') {
      show(made.box(width, height, 1.5, [0, height / 2, -26.5]), flora.moss);
      const [a, b, c]: number[][] = [[], [], []];
      const each = 4.3;
      for (let y = 1.5; y < height; y += each) for (let x = -half + 1.5; x < half; x += each)
        [a, b, c][Math.floor(next() * 3)].push(...place([x + (next() - .5) * 2.6, y + (next() - .5) * 2.6, -26 + next() * .9], made.lean((next() - .5) * .9, (next() - .2) * .8, 1), next() * 6.28, mix(5.2, 7.2, next())));
      [a, b, c].forEach((copies, i) => show(made.tuft(), { kind: 'plain', color: ([[.055, .115, .03], [.035, .085, .025], [.095, .155, .045]] as const)[i] as unknown as Vec, rough: .5, shine: .35, through: .25, depth: .04 }, copies));
    }
    if (design.drape === 'shimmer') {
      show(made.box(width, height, 1.5, [0, height / 2, -27.4]), paint(times(tone(design.drapeColor), .5)));
      const discs: number[] = [];
      const each = Math.max(2.2, width / 80);
      for (let y = each / 2; y < height; y += each) for (let x = -half + each / 2; x < half; x += each) discs.push(...place([x, y, -26], made.lean((next() - .5) * .55, (next() - .5) * .55, 1), 0, each * 1.02));
      show(made.sequin(), { kind: 'plain', color: design.drapeColor === 'gold' ? [.80, .52, .20] : mixed(tone(design.drapeColor)), metal: true, rough: .28, shine: 1.2, shadow: false }, discs);
    }
  } else if (design.drape !== 'none') {
    show(cloth.wall(width, height, -26, design.seed), hang(design.drapeColor));
    show(rod(t => [mix(-half - 1, half + 1, t), height + .6, -26], .9, 2, 8), metal);
  }
  if (design.drape === 'swags') show(cloth.swags(width, height, -24, design.seed), design.fabric === 'velvet' ? hang(design.accent) : drapery(design.accent));
  if (design.drape === 'curtains') {
    const { cloth: panels, ties } = cloth.curtains(width, height, -24, design.seed);
    show(panels, hang(design.accent));
    show(join(ties.map(([x, y]) => rod(t => [x + Math.cos(t * 6.283) * 3.7, y - Math.sin(t * 6.283) * .6, -19.5 + Math.sin(t * 6.283) * 2.6], 1.5, 32, 10))), drapery(design.accent));
  }

  // The arch and its flowers. `t` runs up the left side, over the top and down the right.
  const thick = { 1: 3.6, 2: 5.2, 3: 7 }[design.amount];
  const bump = (t: number, at: number, reach: number) => Math.max(0, 1 - ((t - at) / reach) ** 2) ** .6;
  const covers: Record<Design['cover'], (t: number) => number> = {
    none: () => 0,
    corners: t => thick * 1.25 * Math.max(bump(t, .36, .19), bump(t, .86, .13) * .95),
    top: t => thick * 1.2 * bump(t, .5, .28),
    full: t => thick * (.86 + .22 * Math.sin(t * 19 + design.seed) * Math.sin(t * 7)) * ease(0, .02, Math.min(t, 1 - t) + .012),
    side: t => thick * 1.3 * bump(t, .26, .3), base: t => thick * 1.35 * Math.max(bump(t, .03, .17), bump(t, .97, .17)),
  };
  const cover = covers[design.cover];
  const archHigh = height - 12;
  /** Where a sign can go: the arch's outline, and how far forward its face is. */
  let face: { line: ReturnType<typeof made.archLine>; z: number; /** Where a wire from this far across is tied. */ hang: (x: number) => [number, number] } = {
    // Swags take the top of the wall. Curtains leave an opening that narrows toward the rail.
    line: design.drape === 'curtains' ? cloth.opening(width, height) : signs.box(-half + 4, half - 4, 0, design.drape === 'swags' ? height * .75 : height - 5), z: isWall(design) ? -21 : -18,
    hang: x => [x, design.drape === 'none' && !has('fairy') ? height + 80 : height + 1],
  };
  /** What would hide the words, seen from the front. */
  const blocks: signs.Block[] = [];
  let sign: Stage['sign'];
  const onLine = (line: ReturnType<typeof made.archLine>) => (x: number): [number, number] => [x, made.reachOf(line)(x)[1]];
  const dress = (line: ReturnType<typeof made.archLine>, x: number, z: number, size: (t: number) => number) => {
    if (design.cover === 'none') return;
    const { path, long } = made.pathOf(line, x, z);
    beds.push(flora.garland(path, long, size));
    for (let i = 0; i <= 60; i++) { const [px, py] = path(i / 60); const r = size(i / 60); if (r > .8) blocks.push({ x: px, y: py, r: r * 1.12 }); }
  };
  const ringed = Math.min(archHigh, 96, width - 4);
  const lines: Partial<Record<Design['frame'], () => { line: ReturnType<typeof made.archLine>; x: number; z: number }[]>> = {
    ring: () => [{ line: made.ringLine(ringed), x: 0, z: -6 }], arch: () => [{ line: made.archLine(66, archHigh), x: 0, z: -6 }], square: () => [{ line: made.squareLine(Math.min(width - 24, 96), archHigh - 4), x: 0, z: -6 }],
    heart: () => [{ line: made.heartLine(ringed), x: 0, z: -6 }], hexagon: () => [{ line: made.hexagonLine(Math.min(ringed * 1.12, width - 6)), x: 0, z: -6 }], screen: () => [{ line: made.archLine(Math.min(78, width * .7), archHigh), x: 0, z: -6 }],
    moon: () => [{ line: made.moonLine(ringed), x: 0, z: -6 }],
    triple: () => {
      const [wide, small] = [Math.min(62, width * .36), Math.min(48, width * .29)];
      return [{ line: made.archLine(wide, archHigh), x: 0, z: -6 }, ...[-1, 1].map(way => ({ line: made.archLine(small, archHigh * .8), x: way * (wide + small + 5) / 2, z: -11 }))];
    },
  };
  const arches = lines[design.frame]?.() ?? [];
  for (const [i, { line, x, z }] of arches.entries()) {
    const moved = at(x, 0, 0);
    show(made.frame(line, z), metal, moved);
    if (design.frame === 'heart') show(made.box(30, .5, 22, [0, .25, z]), metal);
    if (design.frame === 'screen') show(made.screen(line, z), metal);
    if (canFill(design)) {
      const color = design.fillColor;
      const edges = made.reachOf(line);
      const highest = Math.max(...line.map(point => point[1]));
      const widest = Math.max(...line.map(point => point[0]));
      if (design.fill === 'cover') show(made.slab(line.map(([px, py]) => [px * 1.018, py <= 1 ? py : py * 1.008]), 2.6, z, 0, 1.1), { ...drapery(color), through: .05, grain: .03 }, moved);
      if (design.fill === 'greenery') {
        show(made.slab(line, 1, z - .6, 0, .4), flora.moss, moved);
        const [a, b]: number[][] = [[], []];
        for (let py = 2; py < highest; py += 4.2) for (let px = -widest; px < widest; px += 4.2) if (made.inside(line, px, py)) [a, b][Math.floor(next() * 2)].push(...place([x + px + (next() - .5) * 2, py + (next() - .5) * 2, z + next() * .8], made.lean((next() - .5) * .9, (next() - .2) * .8, 1), next() * 6.28, mix(4.8, 6.4, next())));
        [a, b].forEach((copies, k) => show(made.tuft(), { kind: 'plain', color: k ? [.04, .09, .026] : [.08, .14, .04], rough: .5, shine: .35, through: .25, depth: .04 }, copies));
      }
      if (design.fill === 'drape') show(cloth.filling(widest - .3, edges, z - .6, design.seed + i), hang(color), moved);
      if (design.fill === 'scarf') {
        // It rests where the arch starts to come down.
        const out = widest * ({ square: .97, hexagon: .5, heart: .5 } as Partial<Record<Design['frame'], number>>)[design.frame]! || widest * .74;
        show(cloth.scarf(out, edges(out)[1] + 1.4, z - 2.6, design.seed + i), fabricOf(color, 'sheer'), moved);
      }
      if (design.fill === 'tied') {
        const { cloth: panels, ties } = cloth.tied(made.widthOf(line), highest, z - 1, design.seed + i);
        show(panels, hang(color), moved);
        show(join(ties.map(([tx, ty]) => rod(t => [tx + Math.cos(t * 6.283) * 2.5, ty - Math.sin(t * 6.283) * .5, z - 1 + Math.sin(t * 6.283) * 2], .9, 28, 9))), hang(color), moved);
      }
    }
    // Three arches share the flowers out: a crown on each, or all of it on some.
    const share = (t: number) => arches.length === 1 ? cover(t) : design.cover === 'corners' ? thick * 1.15 * bump(t, .5, i ? .2 : .24) : design.cover === 'top' ? i ? 0 : cover(t) : design.cover === 'side' ? i === 1 ? covers.full(t) : i ? 0 : thick * bump(t, .3, .2) : cover(t) * (i ? .85 : 1);
    if (design.frame === 'moon') {
      const [from, to] = made.moonGap;
      dress(made.ringLine(ringed), x, z + 1, t => cover(t) * (t > from && t < to ? 0 : ease(0, .06, Math.min(Math.abs(t - from), Math.abs(t - to)))));
    } else if (arches.length === 1 || !(design.cover === 'top' && i || design.cover === 'side' && i === 2)) dress(line, x, z + 1, share);
    // A crescent holds its sign in the hollow.
    if (!i) face = { line: design.frame === 'moon' ? made.moonHollow(ringed) : line, hang: design.frame === 'moon' ? px => onLine(made.ringLine(ringed))(Math.min(px, ringed * .16)) : onLine(line), z: z + (canFill(design) && design.fill === 'cover' ? 1.75 : canFill(design) && design.fill === 'greenery' ? 7 : 1.4) };
  }
  if (design.frame === 'panels' || design.frame === 'wavy') {
    const wide = Math.min(48, width * .32);
    const spread = wide * .86;
    const wavy = design.frame === 'wavy';
    const panels = wavy ? [[-wide * .82, -10, archHigh * .74, wide * 1.02], [0, -4, archHigh, wide * 1.42]] : [[-spread, -9, archHigh * .82, wide], [spread, -9, archHigh * .7, wide], [0, -4, archHigh, wide]];
    const outline = ([, , high, across]: number[]) => wavy ? made.wavyLine(across, high, Math.round(high / 5.4)) : made.archLine(across, high);
    panels.forEach((panel, i) => show(made.slab(outline(panel), 1.6, panel[1], panel[0], .4), { ...paint(times(tone(design.accent), wavy && !i ? .82 : 1)), rough: .75, shine: .1 }));
    if (!wavy) show(join(panels.map(panel => rod(made.pathOf(outline(panel), panel[0], panel[1]).path, .55, 90, 8))), metal);
    const [left, right, main] = wavy ? [0, 1, 1] : [0, 1, 2];
    const edges: Record<Design['cover'], [index: number, (t: number) => number][]> = {
      none: [], corners: [[left, t => thick * 1.2 * bump(t, .32, .26)], [right, t => thick * 1.15 * bump(t, .84, .17)]],
      top: [[main, t => thick * 1.1 * bump(t, .5, .26)]], full: [[left, t => thick * .9 * bump(t, .28, .34)], [main, t => thick * 1.05 * bump(t, .5, .24)], [right, t => thick * .9 * bump(t, .78, .28)]],
      side: [[left, covers.side]], base: [[left, t => thick * 1.3 * bump(t, .03, .2)], [right, t => thick * 1.3 * bump(t, .97, .2)]],
    };
    for (const [index, size] of edges[design.cover]) dress(made.archLine(panels[index][3], panels[index][2]), panels[index][0], panels[index][1] + 1.5, size);
    face = { line: made.archLine(panels[main][3], panels[main][2]), z: panels[main][1] + 1.05, hang: x => [x, archHigh] };
    if (wavy) face.line = signs.box(-panels[main][3] / 2 + 1, panels[main][3] / 2 - 1, 0, archHigh - 3);
  }
  if (design.frame === 'half') {
    // Two that lean toward each other, one taller.
    const [out, gap] = [Math.min(half - 6, 62), 9];
    const sides = [[-1, archHigh], [1, archHigh * .8]].map(([way, high]) => Array.from({ length: 41 }, (_, i): [number, number] => { const a = i / 40 * Math.PI / 2; return [way * mix(out, gap, 1 - Math.cos(a)), high * Math.sin(a) ** .9]; }));
    sides.forEach((line, i) => {
      show(join([made.frame(line, -6), made.box(20, .5, 24, [line[0][0], .25, -6])]), metal);
      if (!i || design.cover !== 'side') dress(line, 0, -5, t => i ? cover(1 - t / 2) : cover(t / 2));
    });
    const line = [...sides[0], ...[...sides[1]].reverse()];
    face = { line, z: -4.6, hang: x => onLine(line)(Math.sign(x) * Math.max(Math.abs(x), gap + 1)) };
  }
  if (design.frame === 'layered') {
    const wide = Math.min(width * .72, 104);
    [[1, 1, -11], [.82, .91, -7], [.64, .82, -3]].forEach(([across, high, z], i) => show(made.slab(made.archLine(wide * across, archHigh * high), 4.2, z, 0, .35), { ...paint(times(tone(design.accent), .86 + i * .07)), rough: .75, shine: .1 }));
    dress(made.archLine(wide, archHigh), 0, -8, cover);
    face = { line: made.archLine(wide * .64, archHigh * .82), z: -.8, hang: x => [x, archHigh * .82] };
  }
  if (design.frame === 'fan') {
    const leaves = made.fan(archHigh, half);
    leaves.forEach(({ line, z }, i) => show(made.slab(line, .9, z, 0, .25), { ...paint(times(tone(design.accent), i % 2 ? .9 : 1)), rough: .7, shine: .12 }));
    show(join(leaves.map(({ line, z }) => rod(made.pathOf(line, 0, z + .3).path, .6, 80, 7))), metal);
    // The flowers follow the tips.
    const arc = Array.from({ length: 41 }, (_, i): [number, number] => { const a = mix(-1.12, 1.12, i / 40); return [Math.sin(a) * Math.min(half, archHigh) * .97, Math.max(4, Math.cos(a) * archHigh * .95)]; });
    dress(arc, 0, -2, cover);
    face = { line: arc.map(([x, y]) => [x * .93, y * .93]), z: 1, hang: onLine(arc) };
  }
  if (design.frame === 'canopy') {
    const [out, back, ahead, top] = [Math.min(half - 6, 60), -15, 46, archHigh];
    const posts = [-1, 1].flatMap(x => [back, ahead].map(z => [x * out, z]));
    show(join([
      ...posts.flatMap(([x, z]) => [rod(t => [x, t * top, z], 1.1, 2, 10), made.box(8, .8, 8, [x, .4, z], .3)]),
      ...[back, ahead].map(z => rod(t => [mix(-out, out, t), top, z], 1.1, 2, 10)), ...[-1, 1].map(x => rod(t => [x * out, top, mix(back, ahead, t)], 1.1, 2, 10)),
    ]), metal);
    const sheerest = fabricOf(design.accent, design.fabric === 'smooth' ? 'sheer' : design.fabric);
    show(join([
      ...posts.map(([x, z], i) => cloth.corner(x, z + 1.4, top - .5, Math.sign(x), design.seed + i)),
      ...[-1, 0].map(i => cloth.swag(i * out, (i + 1) * out, top + 1, top * .13, ahead - 1, design.seed + 9 + i)), ...[-1, 0].map(i => cloth.swag(i * out, (i + 1) * out, top + 1, top * .16, back, design.seed + 12 + i)),
    ]), sheerest);
    dress(made.squareLine(out * 2, top), 0, ahead + 1, cover);
    face = { line: signs.box(-out + 12, out - 12, 0, top * .84), z: back + 4, hang: x => [x, top] };
  }

  // In front: seats, or the hall's own table with a cloth over it.
  let seatHalf = 0;
  const upholster = upholstery(design.seatColor);
  if (design.seat === 'sofa') { const { cloth: soft, frame } = made.sofa(22); show(soft, upholster); show(frame, metal); seatHalf = 36; }
  if (design.seat === 'chaise') { const { cloth: soft, frame } = made.chaise(22); show(soft, upholster); show(frame, metal); seatHalf = 41; }
  if (design.seat === 'throne') {
    const { cloth: soft, frame, buttons } = made.throne(20);
    show(soft, { ...upholster, rough: .9, shine: .4 }); show(frame, metal); show(made.bead(), metal, buttons.flatMap(spot => place(spot, [0, 1, 0], 0, .62)));
    seatHalf = 24;
  }
  if (design.seat === 'peacock') { const { cloth: soft, frame } = made.peacock(20); show(soft, upholster); show(frame, { kind: 'plain', color: [.44, .26, .11], rough: .65, shine: .25, grain: .1, scale: .08 }); seatHalf = 27; }
  if (design.seat === 'chairs') for (const x of [-15.5, 15.5]) { const { cloth: soft, frame } = made.chair(x, 22); show(soft, upholster); show(frame, metal); seatHalf = 30; }
  if (isTable(design)) {
    const long = design.seat === 'sweetheart' ? 62 : Math.min(120, width * .68);
    seatHalf = long / 2 + 2;
    for (const x of [-13, 13]) { const { cloth: soft, frame } = made.chair(x, 10, 46); show(soft, upholster); show(frame, metal); }
    show(cloth.tablecloth(long, 30, 30, 34, design.seed), { ...drapery(design.seatColor), through: .1 });
    const run = long * .82;
    beds.push(flora.garland(t => [(t - .5) * run, 30.6, 45], run, t => 4.6 * { 1: .85, 2: 1, 3: 1.2 }[design.amount] * ease(0, .1, Math.min(t, 1 - t)) * (.85 + .25 * Math.cos((t - .5) * 6)), [0, .55, .85]));
    if (has('candles')) for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) / 5 * long * .84;
      candles.push({ at: [x + next() * 2, 30, 35 - (i % 2) * 5], wide: 3.4, tall: mix(8, 13, (i % 3) / 2) });
    }
  }

  // On the floor, on both sides.
  const inner = Math.max(seatHalf + 5, 30);
  const outer = Math.max(half + 4, inner + 20);
  if (has('floor')) for (const way of [-1, 1]) {
    const long = outer - inner;
    beds.push(flora.garland(t => [way * mix(inner, outer, t), 2.5, 30 - 14 * t], long, t => mix(5, 10.5, ease(0, .75, t)) * ease(0, .06, Math.min(t, 1 - t) + .02) * { 1: .85, 2: 1, 3: 1.18 }[design.amount], [0, .75, .65]));
  }
  if (has('trees')) for (const way of [-1, 1]) {
    const [x, z] = [way * (half + 16), -14];
    const crown = height * .8;
    show(join([
      rod(t => [x + Math.sin(t * 4) * 1.6, t * crown, z], t => mix(2.3, 1.2, t), 24, 9),
      ...[[-13, 9, 4], [12, 11, 2], [3, 14, -8], [-5, 13, 8]].map(([dx, dy, dz], i) => rod(t => [x + dx * t, crown * (.62 + i * .05) + (dy + 8) * t ** .8, z + dz * t], t => mix(1.1, .5, t), 10, 7)),
    ]), { kind: 'plain', color: [.16, .10, .06], rough: .9, shine: .1, grain: .3, scale: .3 });
    show(made.pillar(), paint([.80, .78, .74]), place([x, 0, z], [0, 1, 0], 0, [17, 13, 17]));
    beds.push(flora.dome([x, crown + 9, z], [22, 18, 19], -.85));
  }
  if (has('aisle')) for (const way of [-1, 1]) for (const z of design.marquee ? [112] : [90, 116]) beds.push({ ...flora.dome([way * 32, floor + 2.6, z], [8, 6.6, 8]), ground: floor });
  if (has('towers')) for (const way of [-1, 1]) for (const [x, z, high] of [[half - 4, -3, 58], [half - 21, 8, 38]]) {
    if (x < inner + 4) continue;
    beds.push(flora.garland(t => [way * x, 2 + t * high, z], high, t => { const r = { 1: 5.4, 2: 6.4, 3: 7.4 }[design.amount]; return r * (.9 + .16 * Math.sin(t * 9 + x)) * ease(0, .09, 1 - t + .03); }));
  }
  const ahead = has('riser') ? edge + 5 : 74;
  if (has('front')) for (const [from, to] of has('carpet') ? [[-half * .9, -29], [29, half * .9]] : [[-half * .9, half * .9]]) if (to - from > 8) {
    const long = to - from;
    beds.push({ ...flora.garland(t => [mix(from, to, t), floor + 2.4, ahead], long, t => { const r = { 1: 4.4, 2: 5.6, 3: 6.6 }[design.amount]; return r * (.88 + .2 * Math.sin(t * long * .11 + design.seed)) * ease(0, .05, Math.min(t, 1 - t) + .02); }, [0, .8, .6]), ground: floor });
  }
  if (has('pillars')) for (const way of [-1, 1]) for (const [x, z, high, wide] of [[half + 3, -2, 40, 13], [half - 12, 12, 26, 12]]) {
    const at: Vec = [way * x, 0, z];
    show(made.pillar(), paint([.80, .78, .74]), place(at, [0, 1, 0], 0, [wide, high, wide]));
    const round = { 1: 7.5, 2: 9, 3: 10.5 }[design.amount];
    beds.push(flora.dome([at[0], high + 2.5, z], [round, round * .82, round]));
  }
  if (has('candles')) for (const way of [-1, 1]) {
    const spots = [[0, 0, 15], [5.6, 4, 10], [-5, 5, 7.5], [1, 8.5, 5.5], [10.5, 8, 12.5]];
    for (const [x, z, tall] of spots) candles.push({ at: [way * (inner + 5 + x), 0, 42 + z], wide: 4.2, tall });
  }
  if (has('candles') && has('carpet')) for (const way of [-1, 1]) for (const z of [88, 112]) candles.push({ at: [way * 29, floor, z], wide: 4.6, tall: z === 88 ? 12 : 9 });
  if (has('carpet')) show(made.carpet(46, design.seat === 'table' ? 52 : 8, has('riser') ? edge : 60, 190, -floor), { kind: 'plain', color: times(tone(design.carpet), .85), rough: .95, shine: .05, grain: .22, scale: .08, shadow: false });
  if (has('riser')) show(cloth.skirt(width + 34, -.3, floor + .2, edge + .3, design.seed), drapery('white'));
  if (has('riser')) show(made.box(width + 34, 9, edge + 44, [0, -4.52, (edge - 44) / 2], .4), paint([.74, .71, .67]));

  const tapers: Taper[] = [];
  if (has('candelabra')) for (const way of [-1, 1]) {
    const { stand, tips } = made.candelabra(way * (inner + 8), 3);
    show(stand, metal);
    for (const tip of tips) { tapers.push({ at: tip, size: 1 }); blocks.push({ x: tip[0], y: tip[1] + 2, r: 5 }); }
  }
  if (has('lanterns')) for (const way of [-1, 1]) for (const [x, z, wide, high] of [[inner + 21, 47, 9, 21], [inner + 9, 58, 7, 14]]) {
    const dark = design.metal === 'white' ? metals.white : design.metal === 'gold' ? metals.gold : paint([.03, .028, .027]);
    show(made.lantern(way * x, z, wide, high), dark);
    candles.push({ at: [way * x, 1, z], wide: wide * .5, tall: high * .55 });
  }
  if (has('hanging')) {
    const y = height + 9;
    const run = width * .72;
    beds.push(flora.garland(t => [(t - .5) * run, y + 3 * Math.sin(t * 3.14), 6], run, t => thick * 1.55 * (.85 + .2 * Math.sin(t * 13 + design.seed)) * ease(0, .1, Math.min(t, 1 - t) + .02), [0, -.45, 1]));
    show(join([-.34, 0, .34].map(x => rod(t => [x * width, y + t * 70, 6], .22, 2, 6))), metal);
    for (let i = 0; i < 9; i++) {
      const x = ((i + .5) / 9 - .5) * run * .94;
      const long = mix(9, 24, next()) * (Math.abs(x) < run * .22 ? .55 : 1);
      beds.push(flora.garland(t => [x + Math.sin(t * 4 + i) * .8, y - 4 - t * long, 6 + (i % 3) * 2], long, t => mix(2.4, 1.5, t)));
    }
  }
  if (has('fairy')) {
    const spots: Vec[] = [];
    // Behind sheer cloth they show through it.
    const z = design.drape === 'none' ? -20 : design.fabric === 'sheer' && !isWall(design) && design.drape !== 'swags' ? -30.5 : isWall(design) ? -20.5 : -21;
    const strings = Math.round(width / 6);
    for (let i = 0; i <= strings; i++) for (let y = height - 3 - next() * 4; y > 5; y -= 6.4) spots.push([(i / strings - .5) * (width - 4), y + (next() - .5) * 2, z + (next() - .5)]);
    if (design.drape === 'none') show(rod(t => [mix(-half, half, t), height, z], .5, 2, 7), metal);
    show(made.bead(), { kind: 'plain', color: [1, .76, .44], glow: evening ? 12 : 5, shadow: false }, spots.flatMap(spot => place(spot, [0, 1, 0], 0, .34)));
    show(made.bead(), { kind: 'plain', color: warm, halo: evening ? .2 : .08, shadow: false }, spots.flatMap(spot => place(spot, [0, 1, 0], 0, 2.6)));
  }
  if (has('uplights')) {
    const cans = [-.46, -.2, .2, .46].map((share): Vec => [share * width, 0, -14]);
    show(join(cans.map(([x, , z]) => join([made.box(6, 5, 5, [x, 3.6, z], 1), made.box(5, 1, 6, [x, .5, z], .3)]))), paint([.02, .02, .022]));
  }
  if (has('cake')) {
    // Three stands beside the backdrop. The cake is the customer's own.
    const [x, z] = [-half - 25, 32];
    const stands = [[x, z, 34, 17], [x + 17, z + 13, 22, 13], [x - 15, z + 13, 15, 13]];
    show(made.pillar(), paint([.80, .78, .74]), stands.flatMap(([px, pz, high, wide]) => place([px, 0, pz], [0, 1, 0], 0, [wide, high, wide])));
    show(made.pillar(), metal, place([x, 34, z], [0, 1, 0], 0, [17.6, .8, 17.6]));
    show(made.cake(), { kind: 'plain', color: [.88, .85, .79], rough: .55, shine: .25, through: .1, depth: .2 }, place([x, 34.8, z], [0, 1, 0], 0, .92));
    if (hasFlowers(design)) beds.push(flora.dome([x + 17, 24, z + 13], [6.4, 5.4, 6.4]));
    candles.push({ at: [x - 15, 15, z + 13], wide: 4.6, tall: 9 });
  }
  if (design.welcome) {
    const [x, z] = [half + 25, 40];
    show(made.easel(x, z, 66), design.metal === 'white' ? metals.white : metal);
    show(made.box(25, 35, .7, [x, 45.4, z + 4.6], .25), paint([.86, .845, .81]));
    write({ text: design.welcome, script: design.script, wide: 21, high: 27, lines: 5, bold: .012 }, ['white', 'ivory', 'champagne', 'blush'].includes(design.ink) ? flatInk('gold') : flatInk(design.ink), at(x, 45.4, z + 5.1));
  }
  if (has('petals')) {
    const color = flora.toneOf(design.parts[0].color);
    const spots: number[] = [];
    for (let i = 0; i < 420; i++) {
      const [x, z] = [(next() + next() - 1) * (has('carpet') ? 34 : half * .8), mix(has('riser') ? 72 : 52, 165, next() ** 1.4)];
      const bank = has('front') && Math.abs(z - ahead) < 9;
      if (!bank) spots.push(...place([x, floor + .55, z], made.lean((next() - .5) * .5, 1, (next() - .5) * .5), next() * 6.28, mix(1.7, 2.6, next())));
    }
    show(made.petalShape(), { kind: 'plain', color, rough: .7, shine: .1, through: .3, depth: .05 }, spots);
  }
  if (has('bows')) {
    // At the corners of the backdrop, or on the arch's left shoulder when there is nothing behind it. A sign keeps the middle.
    const shoulder = (): [Vec, number] => {
      const line = design.frame === 'moon' ? made.ringLine(ringed) : face.line;
      const x = -Math.max(...line.map(point => point[0])) * .72;
      return [[x, made.reachOf(line)(x)[1], face.z + (design.cover === 'none' ? 3 : 10)], 13];
    };
    const spots: [Vec, number][] = design.drape !== 'none' ? [[[-half + 9, height - 5, -19], 15], [[half - 9, height - 5, -19], 15]] : [shoulder()];
    for (const [[x, y], size] of spots) blocks.push({ x, y, r: size * .95 }, { x, y: y - size, r: size * .62 });
    show(made.bow(), { ...drapery(design.accent), shine: .5, rough: .45 }, spots.flatMap(([spot, size]) => place(spot, [0, 1, 0], 0, size)));
  }
  if (has('poufs')) show(made.pouf(), upholster, [-1, 1].flatMap(way => place([way * (Math.max(seatHalf, 14) + 15), 0, 40], [0, 1, 0])));
  if (design.marquee) {
    const row = marquee(design.marquee, 23, Math.min(width * .9, 150), floor, has('riser') ? edge + 22 : 84);
    if (row) {
      show(row.box, paint([.83, .82, .79]));
      show(made.bead(), { kind: 'plain', color: [1, .74, .42], glow: evening ? 9 : 3.4, shadow: false }, row.bulbs.flatMap(spot => place(spot, [0, 1, 0], 0, .78)));
      if (evening) { show(made.bead(), { kind: 'plain', color: warm, halo: .18, shadow: false }, row.bulbs.flatMap(spot => place(spot, [0, 1, 0], 0, 3.6))); glow([0, floor + 14, 98], 2.4); }
    }
  }
  // An arch of balloons that starts on the floor at the right and thins out over the top.
  const above = height + (design.drape === 'none' ? -6 : 1);
  const garlandOfBalloons = made.pathOf([[half - 2, 4], [half + 5, height * .35], [half + 2, height * .72], [half - 12, above - 5], [half - 36, above + 3], [-half * .1, above + 2], [-half * .55, above - 1]], 0, -8);
  if (has('balloons')) for (let i = 0; i <= 50; i++) { const [x, y] = garlandOfBalloons.path(i / 50); blocks.push({ x, y, r: mix(13, 7, i / 50) }); }
  if (design.sign !== 'none' && design.words) {
    // Above whoever sits in front.
    const low = { none: 30, sofa: 45, chaise: 41, chairs: 58, table: 51, sweetheart: 51, throne: 76, peacock: 68 }[design.seat];
    const ceiling = has('hanging') ? height - 20 : Infinity;
    let line = face.line.map(([x, y]) => [x, Math.min(y, ceiling)] as [number, number]);
    let over = false;
    const find = (from: number) => signs.fit(design.words, design.script, line, over ? [] : blocks, from, Math.min(92, width * (over ? .8 : .62)), over ? 1 : { 1: .6, 2: .8, 3: 1 }[design.signSize], !over && canPrint(design) ? 4 : over ? 2 : 7);
    let spot = find(low);
    if (!spot) {
      // A tall chair in a small arch leaves no room, so the words hang above everything.
      over = true;
      const from = (design.drape === 'none' ? archHigh + (design.cover === 'none' ? 3 : thick * 1.5) : height + 3) + (has('chandelier') && !arches.length ? 34 : has('hanging') ? 24 : has('bulbs') || has('balloons') ? 12 : 0);
      line = signs.box(-width * .45, width * .45, from - 4, from + 30);
      face = { ...face, line, hang: x => [x, from + 110] };
      spot = find(from);
    }
    if (spot) {
    const { x: across, y: middle, wide, high } = spot;
    sign = { ...spot, line, blocks: over ? [] : blocks, low, above: over };
    const print: Print = { text: design.words, script: design.script, wide, high, lines: signs.mostLines };
    const solid = canPrint(design) && !over;
    // Printed letters need something smooth to stick to. Anywhere else they are cut out instead.
    const kind = design.sign === 'vinyl' && !solid ? 'cutout' : design.sign;
    const strings = (gap: number) => { if (!solid) show(join([-1, 1].map(way => { const from = across + way * wide * .36; const [x, y] = face.hang(from); return rod(t => [mix(from, x, t), mix(middle + gap, y, t), face.z], .09, 1, 4); })), { ...metal, shadow: false }); };
    if (kind === 'vinyl') write({ ...print, bold: .008 }, flatInk(design.ink), at(across, middle, face.z));
    if (kind === 'cutout') {
      // Sheets close together make the letters as thick as they are in life.
      write({ ...print, bold: .02 }, { ...inkOf(design.ink), ...(design.ink === 'gold' ? { color: [.50, .29, .08] as Vec } : {}), shadow: true }, [0, .25, .5, .75, 1, 1.25].flatMap(z => at(across, middle, face.z + .3 + z)));
      strings(print.high * .3);
    }
    if (kind === 'neon') {
      const color = lit(design.neon);
      if (!solid) show(made.box(wide * 1.02, print.high * 1.02, .3, [across, middle, face.z], .12), { ...clear, solid: .02, shine: .4, glass: false });
      // By day a pale tube needs its dark edge to stand out.
      if (!evening) write({ ...print, bold: .075 }, { kind: 'plain', color: times(color, .22), rough: .6 }, at(across, middle, face.z + .7));
      write({ ...print, bold: .012 }, { kind: 'plain', color: evening ? mixed(color) : color, glow: evening ? 6 : 1.7, shadow: true }, [.9, 1.15].flatMap(z => at(across, middle, face.z + z)));
      write({ ...print, bold: .03, blur: .24 }, { kind: 'plain', color, halo: evening ? .75 : .34 }, at(across, middle, face.z + 1.6), 1.5);
      strings(print.high * .5);
      if (evening) glow([across, middle, face.z + 13], 3.4, color);
    }
    if (kind === 'acrylic') {
      const pale = ['white', 'ivory', 'champagne', 'blush'].includes(design.ink);
      show(made.box(wide * 1.04, print.high * 1.06, .5, [across, middle, face.z + 1], .2), { kind: 'plain', color: pale ? [.02, .02, .022] : [.86, .86, .85], rough: .18, shine: 1.1 });
      write({ ...print, wide: wide * .9, high: print.high * .86, bold: .01 }, pale ? inkOf(design.ink) : flatInk(design.ink), at(across, middle, face.z + 1.45));
      strings(print.high * .53);
    }
    }
  }

  if (has('butterflies')) {
    const spots: number[] = [];
    for (let i = 0; i < 34; i++) {
      const t = i / 33;
      // They rise from the lower left and drift over the top.
      const spot: Vec = [mix(-half * .92, half * .5, t ** 1.3) + (next() - .5) * 22, mix(height * .34, height * 1.0, Math.sin(t * 1.9)) + (next() - .5) * 16, -14 + next() * 9];
      const [up, turn, size] = [unitUp(next), (next() - .5) * 2.2, mix(4.5, 8, next())];
      // None of them lands on the words.
      if (sign && Math.abs(spot[0] - sign.x) < sign.wide / 2 + 7 && Math.abs(spot[1] - sign.y) < sign.high / 2 + 7) continue;
      spots.push(...place(spot, up, turn, size));
    }
    show(made.butterfly(), { ...metal, rough: .5 }, spots);
  }
  if (has('chandelier')) {
    // Inside an arch when there is one, and over the middle otherwise.
    const within = arches.length > 0 && (!sign || sign.above) && design.fill !== 'cover' && design.fill !== 'greenery' && design.frame !== 'screen';
    const [size, y, z] = within ? [.62, archHigh - 32, -14] : [1, height + (sign && !sign.above ? 24 : has('hanging') ? -8 : 2), 6];
    const { metal: arms, tips, beads } = made.chandelier(0, 0, within ? 32 / size : 60);
    const put = (spot: Vec): Vec => [spot[0] * size, spot[1] * size + y, spot[2] * size + z];
    show(arms, metal, place([0, y, z], [0, 1, 0], 0, size));
    show(made.bead(), { ...clear, solid: .45, shine: 5 }, beads.flatMap(spot => place(put(spot), [0, 1, 0], 0, .52 * size)));
    for (const tip of tips) tapers.push({ at: put(tip), size: size * .95 });
    if (evening) glow([0, y + 4, z + 8], 3.6);
  }
  burnTapers(tapers, evening, show);
  if (evening && has('candelabra')) for (const way of [-1, 1]) glow([way * (inner + 8), 64, 8], 1.9);
  burnCandles(candles, evening, show);
  if (has('bulbs')) {
    const count = Math.round(width / 44);
    const spots: Vec[] = [];
    const wires: Shape[] = [];
    const top = height + 9;
    const long = (width + 8) / count;
    for (let i = 0; i < count; i++) {
      const knot = (k: number): Vec => [k * long - half - 4, top, -9];
      const path = made.strand(knot(i), knot(i + 1), 13);
      wires.push(rod(path, .13, 24, 5));
      const bulbs = Math.round(long / 5);
      for (let k = 0; k < bulbs; k++) spots.push(add(path((k + .5) / bulbs), [0, -.9, 0]));
    }
    // The strings hang from a slim rail on two posts.
    show(join([...wires, ...[-1, 1].map(way => rod(t => [way * (half + 4), t * (top + .4), -9], .55, 2, 8)), rod(t => [mix(-half - 4, half + 4, t), top + .4, -9], .4, 2, 8)]), { ...metal, shadow: false });
    show(made.bead(), { kind: 'plain', color: [1, .72, .38], glow: evening ? 9 : 2.6, shadow: false }, spots.flatMap(at => place(at, [0, 1, 0], 0, .85)));
    if (evening) {
      show(made.bead(), { kind: 'plain', color: warm, halo: .2, shadow: false }, spots.flatMap(at => place(at, [0, 1, 0], 0, 5)));
      for (const x of [-.33, 0, .33]) glow([x * width, height - 6, -6], 1.5);
    }
  }
  if (has('balloons')) {
    const path = garlandOfBalloons;
    const balls: { at: Vec; r: number }[] = [];
    for (let i = 0; i < 3000; i++) {
      const t = next();
      const r = i < 600 ? mix(5, 7.4, next()) : mix(2, 4, next());
      const thickness = mix(9, 4, t ** 1.2);
      const turn = next() * 6.28;
      const at = add(path.path(t), [Math.cos(turn) * thickness * (1 - t * .5), Math.sin(turn) * thickness * (t > .5 ? .7 : .4), Math.abs(Math.sin(turn * 1.7)) * thickness + (i < 600 ? 0 : 3)]);
      if (at[1] < r || balls.some(other => Math.hypot(...[0, 1, 2].map(k => other.at[k] - at[k])) < (other.r + r) * .8)) continue;
      balls.push({ at, r });
    }
    const shape = made.balloon();
    const kinds: Surface[] = [design.balloons[0], design.balloons[0], design.balloons[1], 'white' as const].map(id => id === 'gold'
      ? { kind: 'plain', color: [.78, .54, .26], metal: true, rough: .3, shine: .8 } : { kind: 'plain', color: tone(id), rough: .3, shine: .9, through: .25, depth: .2 });
    kinds.forEach((surface, kind) => show(shape, surface, balls.flatMap(({ at, r }, i) => (i * 7 + i % 3) % 4 === kind ? place(at, made.lean(next() - .5, 1.2, next() - .2), next() * 6, r) : [])));
  }

  let flowers = 0;
  if (hasFlowers(design)) {
    const planted = flora.plant(design, beds);
    flowers = planted.count;
    const [walls, others] = [true, false].map(wall => beds.filter(bed => !!bed.wall === wall));
    if (others.length) show(join(others.map(bed => bed.under)), flora.moss);
    // What shows between the flowers of a wall is more flowers.
    if (walls.length) show(join(walls.map(bed => bed.under)), paint(times(flora.toneOf(design.parts[0].color), .42)));
    for (const { shape, surface, copies } of planted.pieces) show(shape, surface, copies);
  }

  // Soft lamps on the floor wash the back wall from below.
  const wash = has('uplights') ? lit(design.uplight) : warm;
  if (evening || has('uplights')) for (const x of has('uplights') ? [-.46, -.2, .2, .46] : [-.4, -.14, .14, .4]) glow([x * width, 9, -11], has('uplights') ? evening ? 9 : 7 : 3.1, wash);
  // One warm lamp out in the room keeps the front from going gray.
  if (evening) glow([0, height * 1.1, 110], 55);

  // Whatever the room, bulbs and signs left over of the renderer's sixteen goes to the candles.
  if (evening) shareLight(candles, mostPoints - points.length, glow);

  const least = Math.max(half + (has('trees') ? 42 : has('balloons') ? 14 : has('pillars') || has('floor') || has('bulbs') || has('towers') || has('lanterns') || has('candelabra') || has('front') ? 16 : 5), has('riser') ? half + 18 : 0);
  const tall = Math.max(sign?.above ? sign.y + sign.high / 2 + 6 : 0, height + (has('chandelier') && sign && !sign.above ? 48 : has('chandelier') && !(arches.length && design.fill !== 'cover' && design.fill !== 'greenery' && design.frame !== 'screen') ? 26 : has('hanging') ? 21 : has('bulbs') ? 11 : has('balloons') ? 11 : 4));
  // Things beside the stage move the middle of the picture, and things in front of it need room below.
  const [left, right] = [has('cake') ? Math.max(half + 48, least) : least, design.welcome ? Math.max(half + 42, least) : least];
  const wide = (left + right) / 2;
  const bottom = floor - (has('aisle') ? 28 : design.marquee ? 17 : has('front') || has('petals') || has('carpet') && has('candles') ? 10 : 0);
  const center: Vec = [(right - left) / 2, (tall + bottom) / 2, 8];
  const reach = Math.hypot(wide, (tall - bottom) / 2, 46);
  surround(design.room, reach, floor, evening, next, show);

  for (const piece of pieces) piece.copies = Float32Array.from(piece.copies, (value, i) => i % 16 < 12 ? value * scale : value);
  return {
    sign, pieces, points: points.map(({ at, power }) => ({ at: times(at, scale), power })), mood: moodOf(evening),
    reach: reach * scale, center: times(center, scale), wide: wide * scale, tall: (tall - bottom) * scale, light: flowers > 90, flowers,
  };
}

/** A camera to walk around with. The whole stage always fits before zooming in. `room` is the share of the picture kept free at each edge. */
export function orbit({ center, reach, wide, tall }: Stage, aspect: number, room: { top: number; bottom: number; side: number }) {
  const distance = reach * 3.4;
  const height = Math.max(tall / 2 / (1 - room.top - room.bottom), wide / aspect / (1 - 2 * room.side)) / (distance - 4);
  return ({ turn, lift, zoom, x, y }: Orbit): Camera => {
    const back: Vec = [Math.sin(turn) * Math.cos(lift), Math.sin(lift), Math.cos(turn) * Math.cos(lift)];
    const right: Vec = [Math.cos(turn), 0, -Math.sin(turn)];
    const above = cross(back, right);
    const to = add(add(center, right, x * height * aspect * distance), above, (y + (room.top - room.bottom) / zoom) * height * distance);
    return { from: add(to, back, distance), to, up: [0, 1, 0], height: height / zoom, blur: reach * .003 / zoom };
  };
}
