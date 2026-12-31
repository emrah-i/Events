/** Turns a table design into a real, three-dimensional guest table. The table, chairs, plates and glasses stand for the hall's own. */
import { tableFlowers, type Table } from '../../shared/table';
import { random } from '../random';
import type { Mesh } from './assets';
import * as cloth from './cloth';
import { mostPoints, type Point, type Shape, type Surface } from './engine';
import * as flora from './flora';
import * as made from './furniture';
import { burnCandles, burnTapers, clear, drapery, metals, moodOf, paint, scale, shareLight, surround, tone, warm, wax, type Candle, type Piece, type Taper } from './kit';
import { add, ease, mix, times, type Vec } from './math';
import type { Orbit, Stage } from './stage';
import { join, place, rod, still } from './shapes';
import * as ware from './tableware';

const high = 30;
const up: Vec = [0, 1, 0];
/** From standing height, a little above the table. */
export const above: Orbit = { turn: 0, lift: .32, zoom: 1, x: 0, y: 0 };

export function setTable(table: Table, evening = false): Stage {
  const next = random(table.seed + 90);
  const has = (id: Table['touches'][number]) => table.touches.includes(id);
  const pieces: Piece[] = [];
  const points: Point[] = [];
  const show = (shape: Shape | Mesh, surface: Surface, copies: number[] | Float32Array = still()) => { if (copies.length) pieces.push({ shape, surface, copies }); };
  const glow = (at: Vec, power: number, color = warm) => points.push({ at, power: times(color, power) });
  const beds: flora.Bed[] = [];
  const candles: Candle[] = [];
  const tapers: Taper[] = [];
  /** Small bare flames: candles on water and tall thin candles. */
  const floats: Vec[] = [];
  const metal = metals[table.metal];
  const full = { 1: .86, 2: 1, 3: 1.16 }[table.amount];
  const long = table.shape === 'long';
  const [half, deep] = long ? [48, 21] : [30, 30];
  const at = (x: number, y: number, z: number, turn = 0, size: number | Vec = 1) => place([x, y, z], up, turn, size);

  // The cloth, and what goes over it.
  const rim = long ? cloth.longRim(half * 2, deep * 2) : cloth.roundRim(half);
  const linen: Surface = table.linen === 'velvet' ? { ...drapery(table.cloth), color: times(tone(table.cloth), .8), rough: .95, shine: .5, through: .02, grain: .12, scale: .12 }
    : table.linen === 'sequin' ? { ...drapery(table.cloth), color: times(tone(table.cloth), .55), through: 0 } : { ...drapery(table.cloth), through: .1 };
  const { shape: under, face: skirt } = cloth.draped(rim, high, () => high - .5, 1.7, 0, table.seed);
  show(under, linen);
  if (table.linen === 'sequin') {
    // Rows of small discs, each tipped a little its own way.
    const discs: number[] = [];
    const each = 1.35;
    const disc = (spot: Vec, out: Vec) => discs.push(...place(spot, made.lean(out[0] + (next() - .5) * .42, out[1] + (next() - .5) * .42, out[2] + (next() - .5) * .42), 0, each * 1.12));
    for (let x = -half; x <= half; x += each) for (let z = -deep; z <= deep; z += each) if (long || Math.hypot(x, z) < half) disc([x + (next() - .5) * .4, high + .08, z + (next() - .5) * .4], [0, 1, 0]);
    const around = Math.round(rim.whole / each);
    for (let row = 0, down = .6; down < high - 1; row++, down += each) for (let i = 0; i < around; i++) disc(skirt((i + (row % 2) / 2) / around, down), [rim.at(i / around)[2], 0, rim.at(i / around)[3]]);
    show(made.sequin(), { kind: 'plain', color: table.cloth === 'gold' ? [.80, .52, .20] : times(tone(table.cloth), 1.25), metal: true, rough: .52, shine: 1.3, shadow: false }, discs);
  }
  const second: Surface = { ...drapery(table.layerColor), through: .12 };
  const top = high + (table.layer === 'none' ? 0 : .2);
  if (table.layer === 'runner') show(cloth.runner(half, top + (table.linen === 'sequin' ? .1 : 0), long ? 13 : 14, 13, table.seed + 3), second);
  if (table.layer === 'overlay') show(cloth.draped(rim, top + (table.linen === 'sequin' ? .1 : 0), t => {
    // Square on a round table, so its corners hang lowest.
    if (long) return 9.5;
    const a = t * 2 * Math.PI;
    return Math.min(16, (half + 2.5) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) - half);
  }, .7, 1.7, table.seed + 5).shape, second);

  // A place for every guest. `turn` faces each one.
  const seats = long
    ? [...[-1, 1].flatMap(way => [-36, -12, 12, 36].map(x => ({ x, z: way * (deep - 7), turn: way > 0 ? 0 : Math.PI, out: 18 }))), ...[-1, 1].map(way => ({ x: way * (half - 7), z: 0, turn: -way * Math.PI / 2, out: 18 }))]
    : Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * Math.PI * 2; return { x: Math.sin(a) * 22.2, z: Math.cos(a) * 22.2, turn: -a, out: 19 }; });
  const dishes = long ? seats.slice(0, 8) : seats;
  /** Copies of something at every place, moved from its middle by `x` and `z` as the guest sees it. */
  const each = (spots: typeof seats, x: number, y: number, z: number, size: number | Vec = 1, spin = 0) => spots.flatMap(({ x: px, z: pz, turn }) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    return at(px + c * x - s * z, y, pz + s * x + c * z, turn + spin, size);
  });
  const plain = paint([.86, .85, .83]);
  let stack = top + .1;
  if (table.charger !== 'none') {
    const surface = table.charger === 'clear' ? { ...clear, solid: .28 } : metals[table.charger];
    show(ware.charger(), surface, each(dishes, 0, stack, 0));
    if (table.charger !== 'white') show(made.bead(), surface, dishes.flatMap(spot => ware.chargerBeads().flatMap(([x, y, z]) => each([spot], x, stack + y, z, .26))));
    stack += .38;
  }
  show(ware.plate(), { ...plain, rough: .22, shine: .9 }, each(dishes, 0, stack, 0));
  const beside = table.charger === 'none' ? 6.3 : 7.1;
  show(join([ware.moved(ware.fork(), [-beside, 0, 2.2]), ware.moved(ware.knife(), [beside, 0, 2.2])]), { ...metals.silver, rough: .3 }, each(dishes, 0, top, 0));
  show(ware.goblet(), { ...clear, solid: .26 }, each(dishes, 5.4, top, -7));
  const napkin: Surface = { ...drapery(table.napkinColor), through: .12 };
  if (table.napkin === 'flat') show(ware.napkinFlat(), napkin, each(dishes, 0, stack + .5, 0));
  if (table.napkin === 'ring') { const { cloth: soft, ring } = ware.napkinRing(); show(soft, napkin, each(dishes, 0, stack + .25, 0)); show(ring, metal, each(dishes, 0, stack + .25, 0)); }
  if (table.napkin === 'fan') show(ware.napkinFan(), napkin, each(dishes, 0, stack + .3, 0));

  // The hall's chairs. The nearest ones are left out, so the cloth can be seen.
  const seated = seats.filter(({ x, z }) => !(z > (long ? 10 : 18) && Math.abs(x) < (long ? 30 : 12)));
  if (table.chairs === 'cover') show(ware.chairCover(), { ...drapery(table.cloth), through: .1 }, each(seated, 0, 0, 18));
  else {
    const { frame, pad } = ware.hallChair();
    show(frame, { kind: 'plain', color: [.40, .25, .12], rough: .55, shine: .35, grain: .08, scale: .1 }, each(seated, 0, 0, 18));
    show(pad, paint([.72, .68, .61]), each(seated, 0, 0, 18));
  }
  if (table.chairs !== 'plain') {
    const cover = table.chairs === 'cover';
    const ribbon: Surface = { ...drapery(table.sash), shine: .45, rough: .48 };
    show(ware.sash(cover), ribbon, each(seated, 0, 0, 18));
    show(made.bow(), ribbon, each(seated, 0, 26.5, 18 + (cover ? 11.6 : 9.8), 7.4));
  }

  // The centerpiece. A long table gets more than one.
  const spots = !long ? [0] : ['tall', 'vase', 'candelabra'].includes(table.center) ? [-25, 25] : table.center === 'garland' ? [0] : [-31, 0, 31];
  const narrow = long ? .72 : 1;
  for (const [i, x] of spots.entries()) {
    const base = (shape: Shape, surface: Surface) => show(shape, surface, at(x, top, 0));
    if (table.center === 'low') {
      base(ware.bowl(), metal);
      beds.push({ ...flora.dome([x, top + 7, 0], [9.6 * full * (long ? .9 : 1), 5.6 * full, 9.6 * full * narrow]), ground: top + 1 });
    }
    if (table.center === 'tall') {
      base(ware.trumpet(24), metal);
      beds.push(flora.dome([x, top + 28.5, 0], [12.5 * full, 8.6 * full, 12.5 * full], -.45));
    }
    if (table.center === 'vase') {
      show(made.glass(), { ...clear, solid: .2 }, at(x, top, 0, 0, [6.4, 23, 6.4]));
      show(ware.fill(), { ...clear, color: [.80, .88, .88], solid: .12 }, at(x, top + .5, 0, 0, [5.8, 9, 5.8]));
      show(join(Array.from({ length: 13 }, (_, k) => { const a = k * 2.4; const r = 1.9 * Math.sqrt((k + .5) / 13); return rod(t => [x + Math.cos(a + t * 1.6) * r * mix(1, 1.2, t), top + .8 + t * 23.5, Math.sin(a + t * 1.6) * r * mix(1, 1.2, t)], .2, 10, 6); })), { kind: 'plain', color: [.10, .19, .06], rough: .6, shine: .2 });
      beds.push(flora.dome([x, top + 27, 0], [10.6 * full, 7.6 * full, 10.6 * full], -.4));
    }
    if (table.center === 'garland') {
      const run = long ? half * 1.9 : half * .98;
      beds.push({ ...flora.garland(t => [(t - .5) * run, top + 1.6, Math.sin(t * 9 + table.seed) * (long ? 1.4 : 1)], run, t => (long ? 3.7 : 4.6) * full * ease(0, .1, Math.min(t, 1 - t) + .02) * (.88 + .16 * Math.sin(t * 17 + table.seed)), [0, 1, .35]), ground: top });
    }
    if (table.center === 'buds') {
      const vases = [[-6.4, 1.6, 6], [-2.4, -2.2, 8.4], [1.2, 2.6, 5.4], [5, -1, 7.4], ...(long ? [] : [[-1.6, 6.2, 5], [2, -6.6, 6.6]])];
      show(ware.bottle(), { ...clear, solid: .5 }, vases.flatMap(([dx, dz, tall]) => at(x + dx, top, dz, 0, [tall * 1.1, tall, tall * 1.1])));
      show(join(vases.map(([dx, dz, tall]) => rod(t => [x + dx + Math.sin(t * 2) * .5, top + .6 + t * (tall + 2.6), dz], .13, 6, 5))), { kind: 'plain', color: [.12, .22, .07], rough: .6, shine: .2 });
      for (const [dx, dz, tall] of vases) beds.push({ ...flora.dome([x + dx + .4, top + tall + 2.8, dz], [2.3 * full, 1.8 * full, 2.3 * full], -.1), ground: top + tall - 1 });
    }
    if (table.center === 'floating') {
      const vases = long ? [[-5.2, .6, 10], [0, -1, 14], [5.2, .8, 7]] : [[-5.4, 2.6, 11], [.6, -3.4, 16], [5.6, 2.8, 8]];
      show(made.glass(), { ...clear, solid: .16 }, vases.flatMap(([dx, dz, tall]) => at(x + dx, top, dz, 0, [4.6, tall, 4.6])));
      show(ware.fill(), { ...clear, color: [.78, .88, .90], solid: .16 }, vases.flatMap(([dx, dz, tall]) => at(x + dx, top + .4, dz, 0, [4.5, tall * .74, 4.5])));
      // A wide, low candle on the water.
      show(made.pillar(), wax, vases.flatMap(([dx, dz, tall]) => at(x + dx, top + tall * .74, dz, 0, [3.3, 1.1, 3.3])));
      for (const [dx, dz, tall] of vases) floats.push([x + dx, top + tall * .74 + 1.1, dz]);
      const r = long ? 8.6 : 10.6;
      beds.push({ ...flora.garland(t => [x + Math.cos(t * 6.283) * r, top + 1.1, Math.sin(t * 6.283) * r * (long ? .5 : .86)], r * 5.4, () => 2.5 * full, [0, 1, .3]), ground: top });
    }
    if (table.center === 'lantern') {
      const [wide, tall] = long ? [6.4, 15] : [7.4, 18];
      show(made.lantern(0, 0, wide, tall), metal, at(x, top, 0));
      candles.push({ at: [x, top + .9, 0], wide: wide * .52, tall: tall * .5, flame: .8 });
      const r = wide * .5 + 3.6;
      beds.push({ ...flora.garland(t => [x + Math.cos(t * 6.283) * r, top + 1.4, Math.sin(t * 6.283) * r * (long ? .78 : 1)], r * 6, t => 2.9 * full * (.85 + .25 * Math.sin(t * 6.283 * 2 + i)), [0, 1, .3]), ground: top });
    }
    if (table.center === 'candelabra') {
      const { stand, tips } = made.candelabra(0, 0, 25);
      base(stand, metal);
      for (const [a, b, c] of tips) tapers.push({ at: [x + a, top + b, c], size: .92 });
      beds.push({ ...flora.dome([x, top + 2.6, 0], [8.6 * full, 4.6 * full, 8.6 * full * narrow]), ground: top }, flora.dome([x, top + 19, 0], [4.4 * full, 3.2 * full, 4.4 * full], -.7));
    }
  }

  // Small things in the space that is left between the centerpiece and the plates.
  const reachOut = { low: 12.4, tall: 6.5, vase: 6.5, garland: 7, buds: 9.5, floating: 14, lantern: 12, candelabra: 12, none: 3 }[table.center];
  const around = (count: number, r: number, shift: number): [number, number][] => long
    ? Array.from({ length: count }, (_, i) => { const x = ((i + .5) / count - .5) * half * 1.78 + shift * 4; return [x, (i % 2 ? 1 : -1) * (table.center === 'garland' ? 5.4 : 3.4)]; })
    : Array.from({ length: count }, (_, i) => { const a = (i + shift) / count * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r * (table.center === 'garland' ? .8 : 1)]; });
  const clearOf = ([x]: [number, number]) => !long || table.center === 'garland' || spots.every(spot => Math.abs(x - spot) > (table.center === 'low' || table.center === 'floating' || table.center === 'lantern' ? 9.6 : 4.8));
  if (has('votives')) for (const [x, z] of around(long ? 12 : 8, Math.min(15.4, reachOut + 1.8), .25).filter(clearOf)) candles.push({ at: [x, top, z], wide: 2.3, tall: 2.9, flame: .55 });
  if (has('tapers')) {
    const tall = 8;
    const stands = around(long ? 6 : 4, Math.min(14.6, reachOut + 1.2), long ? .1 : .5).filter(clearOf);
    show(ware.holder(tall * .5), metal, stands.flatMap(([x, z], i) => at(x, top, z, 0, [1, i % 2 ? 1 : 1.5, 1])));
    const tops = stands.map(([x, z], i): Vec => [x, top + tall * .5 * (i % 2 ? 1 : 1.5), z]);
    show(ware.taperCandle(), wax, tops.flatMap(([x, y, z]) => at(x, y - .3, z, 0, [.8, 9.6, .8])));
    for (const spot of tops) floats.push(add(spot, [0, 9.2, 0]));
  }
  if (has('petals')) {
    const loose: number[] = [];
    for (let i = 0; i < (long ? 190 : 150); i++) {
      const a = next() * Math.PI * 2;
      const r = Math.sqrt(next()) * 15.4;
      const [x, z] = long ? [(next() - .5) * half * 1.86, (next() + next() - 1) * 6.6] : [Math.sin(a) * r, Math.cos(a) * r];
      loose.push(...place([x, top + .3, z], made.lean((next() - .5) * .5, 1, (next() - .5) * .5), next() * 6.28, mix(1.3, 2, next())));
    }
    show(made.petalShape(), { kind: 'plain', color: flora.toneOf(table.parts[0].color), rough: .7, shine: .1, through: .3, depth: .05 }, loose);
  }
  if (has('lights')) {
    const run = long ? half * 1.84 : 44;
    const path = (t: number): Vec => long ? [(t - .5) * run, top + .5 + Math.sin(t * 60) * .2, Math.sin(t * 17) * 4.6] : [Math.cos(t * 12.566) * mix(9, 15, t), top + .5 + Math.sin(t * 60) * .2, Math.sin(t * 12.566) * mix(9, 15, t)];
    show(rod(path, .06, 200, 4), { ...metal, shadow: false });
    const bulbs = Array.from({ length: 64 }, (_, i) => path((i + .5) / 64));
    show(made.bead(), { kind: 'plain', color: [1, .76, .44], glow: evening ? 11 : 4.5, shadow: false }, bulbs.flatMap(([x, y, z]) => at(x, y + .15, z, 0, .26)));
    show(made.bead(), { kind: 'plain', color: warm, halo: evening ? .2 : .08, shadow: false }, bulbs.flatMap(([x, y, z]) => at(x, y + .15, z, 0, 1.7)));
  }
  const card = paint([.86, .845, .81]);
  const write = (text: string, wide: number, tall: number, copies: number[], lines = 1) => pieces.push({
    shape: made.plate(wide, tall), copies, print: { text, script: 'serif', wide, high: tall, lines, bold: .01 },
    surface: { ...paint([.10, .08, .06]), shadow: false, print: { size: [wide / 2, tall / 2], words: [wide, tall], ink: [1, 1, 1], cut: true } },
  });
  if (has('number')) {
    const [x, z] = long ? [table.center === 'garland' ? 0 : 15.5, table.center === 'garland' ? 5.6 : 4.6] : [0, Math.min(15.2, reachOut + 2.6)];
    show(join([ware.holder(1.6), rod(t => [0, 1 + t * 4, 0], .1, 2, 6)]), metal, at(x, top, z));
    show(made.box(4.4, 6, .2, [0, 0, 0], .06), card, at(x, top + 7.6, z));
    write('5', 3.6, 4.6, at(x, top + 7.6, z + .13));
  }
  if (has('menus')) {
    // Leaning on the glass side of the plate, or lying on the napkin.
    const lying = (spot: typeof seats[number], y: number): number[] => {
      const [c, s] = [Math.cos(spot.turn), Math.sin(spot.turn)];
      const [dx, dz] = [-10.6, .4];
      return place([spot.x + c * dx - s * dz, y, spot.z + s * dx + c * dz], up, spot.turn, 1);
    };
    const flat = (wide: number, deepness: number) => made.box(wide, .12, deepness, [0, .1, 0], .04);
    show(flat(3.2, 7), card, dishes.flatMap(spot => lying(spot, top)));
    show(join([-2.4, -1.4, -.4, .6, 1.6].map((z, i) => made.box(i ? 1.9 : 1.4, .03, i ? .1 : .3, [0, .19, z], .01))), paint([.16, .13, .10]), dishes.flatMap(spot => lying(spot, top)));
  }
  if (has('favors')) {
    const { box, ribbon } = ware.favor();
    show(box, paint(times(tone('white'), .95)), each(dishes, -3.4, top, -8.6, 1, .3));
    show(ribbon, { ...drapery(table.napkinColor), shine: .5, rough: .4 }, each(dishes, -3.4, top, -8.6, 1, .3));
  }

  burnTapers(tapers, evening, show);
  burnCandles(candles, evening, show);
  if (floats.length) {
    show(made.flame(), { kind: 'plain', color: [1, .62, .24], glow: evening ? 11 : 4, shadow: false }, floats.flatMap(spot => place(spot, up, 0, [.7, 1.4, .7])));
    if (evening) show(made.bead(), { kind: 'plain', color: warm, halo: .22, shadow: false }, floats.flatMap(spot => place(add(spot, [0, .8, 0]), up, 0, 4.4)));
  }

  let flowers = 0;
  if (tableFlowers(table)) {
    const planted = flora.plant(table, beds);
    flowers = planted.count;
    show(join(beds.map(bed => bed.under)), flora.moss);
    for (const { shape, surface, copies } of planted.pieces) show(shape, surface, copies);
  }

  // Soft lamps along the wall, and one out in the room.
  if (evening) {
    for (const x of [-64, 0, 64]) glow([x, 10, -52], 2.6);
    glow([0, 118, 96], 50);
    shareLight([...candles, ...floats.map(([x, y, z]) => ({ at: [x, y - 3, z] as Vec, wide: 1, tall: 2 })), ...tapers.map(({ at: spot }) => ({ at: spot, wide: 1, tall: 5 }))], mostPoints - points.length, glow);
  }

  const across = half + 27;
  const tallest = { low: 14, tall: 40, vase: 38, garland: 8, buds: 14, floating: 18, lantern: 20, candelabra: 33, none: 8 }[table.center];
  // Seen from above, the far chairs stand higher in the picture and the near ones lower.
  const [rise, lean] = [Math.cos(above.lift), Math.sin(above.lift)];
  const most = Math.max(37 * rise + (deep + 19) * lean, (high + tallest) * rise + 2);
  const least = -(deep + (long ? 21 : 5)) * lean;
  const tall = most - least;
  const center: Vec = [0, (most + least) / 2 / rise, 0];
  const reach = Math.hypot(across, tall / 2, deep + 24);
  surround(table.room, reach, 0, evening, next, show);

  for (const piece of pieces) piece.copies = Float32Array.from(piece.copies, (value, i) => i % 16 < 12 ? value * scale : value);
  return {
    pieces, points: points.map(({ at: spot, power }) => ({ at: times(spot, scale), power })), mood: moodOf(evening),
    reach: reach * scale, center: times(center, scale), wide: across * scale, tall: tall * scale, light: flowers > 90, flowers, home: above,
  };
}
