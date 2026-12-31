/** Everything made of cloth. Sizes are in inches. The floor is at 0 and the front faces +z. */
import { random } from '../random';
import { ease, mix, type Vec } from './math';
import { join, sheet } from './shapes';
import type { Shape } from './engine';

const circle = Math.PI * 2;
/** Folds that never repeat exactly: how far the cloth stands out, from about -1 to 1, at a distance along the rail. */
function pleats(seed: number, every: number) {
  const next = random(seed);
  const [a, b, c, d] = [next(), next(), next(), next()].map(value => value * circle);
  return (x: number) => {
    const at = x / every * circle + Math.sin(x / every * .9 + a) * 1.5 + Math.sin(x / every * .37 + b) * 2.2;
    // Round fronts and tight valleys, the way hanging cloth falls. Some folds are deeper than others.
    const deep = .72 + .28 * Math.sin(x / every * 1.3 + d) * Math.sin(x / every * .53 + a);
    return (1 - 2 * Math.abs(Math.sin(at / 2 + c)) ** 1.5) * -.8 * deep + Math.sin(at * .5 + d) * .3;
  };
}

/** A gathered curtain from a rail down to the floor. */
export function wall(width: number, height: number, z: number, seed: number, floor = 0): Shape {
  const fold = pleats(seed, 5.6);
  const across = Math.round(width / 5.6 * 11);
  return sheet(across, 26, (u, v) => {
    const x = (u - .5) * width;
    const [y, fall] = [mix(height, floor + .2, v), ease(0, .5, v)];
    // Folds wander a little on the way down and spread where they meet the floor.
    const drift = Math.sin(v * 3 + x * .11) * .5 * v;
    return { at: [x + drift, y, z + fold(x + drift * 1.5) * mix(.75, 1.9, fall) + ease(.93, 1, v) * 1.2], uv: [0, 9] };
  });
}

/** One loose length hung between two points, with folds that follow its curve. */
function swag(left: number, right: number, top: number, sag: number, z: number, seed: number): Shape {
  const next = random(seed);
  const [a, b] = [next() * circle, next() * .4 + 1];
  return sheet(44, 46, (u, v) => {
    const middle = Math.sin(Math.PI * u);
    const hang = 1 - (2 * u - 1) ** 2;
    const open = middle ** .7;
    // Gathered into a knot at each end, opening out in between.
    const drop = mix(-.4, sag, v) * hang + v * mix(2.5, 0, open);
    const fold = Math.sin(v * circle * 5.2 * b + a + Math.sin(u * 5) * .5) * 1.15 * open;
    return { at: [mix(left, right, u), top - drop, z + 1.5 + open * (3.8 * Math.sin(Math.PI * Math.min(1, v * .75 + .15))) + fold], uv: [0, 9] };
  });
}
/** A short pleated tail that covers the knot between two swags. */
function tail(x: number, wide: number, top: number, long: number, z: number, slant: number, seed: number): Shape {
  const fold = pleats(seed, wide / 3.2);
  return sheet(40, 18, (u, v) => {
    const spread = mix(.45, 1, ease(0, .5, v));
    const length = long * (1 - slant * (slant > 0 ? u : u - 1));
    return { at: [x + (u - .5) * wide * spread, top + .5 - v * length, z + 5 + fold(u * wide) * 1.5 * spread], uv: [0, 9] };
  });
}
export function swags(width: number, height: number, z: number, seed: number): Shape {
  const count = Math.round(width / 46);
  const each = width / count;
  const knots = Array.from({ length: count + 1 }, (_, i) => -width / 2 + i * each);
  return join([
    ...knots.slice(1).map((right, i) => swag(knots[i], right, height + 1, height * .19, z + 2, seed + i)),
    ...knots.map((x, i) => i === 0 || i === count ? tail(x + (i ? -3 : 3), 13, height + 1, height * .52, z + 1, i ? -.45 : .45, seed + 20 + i) : tail(x, 9, height + 1, height * .27, z + 1, 0, seed + 20 + i)),
  ]);
}

/** Two long curtains, each swept to its side and tied. Returns where the ties go. */
export function curtains(width: number, height: number, z: number, seed: number, floor = 0): { cloth: Shape; ties: [x: number, y: number][] } {
  const tie = height * .44;
  const half = width / 2;
  const side = (way: number) => {
    const fold = pleats(seed + way, 1 / 7.5);
    return sheet(110, 46, (u, v) => {
      const y = mix(height + 1, floor + .2, v);
      const above = Math.max(0, (y - tie) / (height - tie));
      const below = Math.max(0, (tie - y) / tie);
      // The free edge sweeps from the middle of the rail to the tie, then hangs.
      const inner = y > tie ? mix(half - 7, 5, above ** 1.7) : half - 7 - 9 * ease(0, .8, below);
      const outer = half + 1;
      const wide = outer - inner;
      const lean = y > tie ? Math.sin(Math.PI * Math.min(1, above * 1.05)) * -3 * u : 0;
      return { at: [way * mix(outer, inner, u), y + lean, z + 4 + fold(u) * Math.min(2.6, .7 + wide * .045) + Math.sin(u * Math.PI) * 1.5], uv: [0, 9] };
    });
  };
  // The left one is a mirror image, so its triangles face the other way. Cloth is drawn from both sides.
  return { cloth: join([side(1), side(-1)]), ties: [[half - 3, tie], [-half + 3, tie]] };
}

/** The outline of what two tied curtains leave open. */
export function opening(width: number, height: number): [number, number][] {
  const [tie, half] = [height * .44, width / 2];
  const side = Array.from({ length: 25 }, (_, i): [number, number] => { const above = i / 24; return [Math.max(5, half - 10 - (half - 12) * above ** 1.7), tie + above * (height - tie)]; });
  return [[-half + 20, 0], ...side.map(([x, y]): [number, number] => [-x, y]), ...[...side].reverse(), [half - 20, 0]];
}

/** The edge of a table: how long it is, and for each share of the way around, a place on it and which way is out. */
export type Rim = { whole: number; at: (t: number) => [x: number, z: number, outX: number, outZ: number] };
/** A long table with soft corners, starting at the back left. */
export function longRim(width: number, deep: number): Rim {
  const round = 3;
  const [w, d] = [width / 2 - round, deep / 2 - round];
  const sides = [[2 * w, 0], [round * Math.PI / 2, 1], [2 * d, 0], [round * Math.PI / 2, 1], [2 * w, 0], [round * Math.PI / 2, 1], [2 * d, 0], [round * Math.PI / 2, 1]] as const;
  const whole = sides.reduce((sum, [long]) => sum + long, 0);
  const at = (t: number): [number, number, number, number] => {
    let left = t * whole;
    let [x, zz, turn] = [-w, -d - round, 0];
    for (const [long, bend] of sides) {
      const part = Math.min(left, long);
      const heading = [Math.cos(turn), Math.sin(turn)];
      if (bend) {
        const angle = part / round;
        const [cx, cz] = [x - heading[1] * round, zz + heading[0] * round];
        [x, zz] = [cx + Math.sin(turn + angle) * round, cz - Math.cos(turn + angle) * round];
        turn += angle;
      } else [x, zz] = [x + heading[0] * part, zz + heading[1] * part];
      left -= part;
      if (left <= 0) break;
    }
    return [x, zz, Math.sin(turn), -Math.cos(turn)];
  };
  return { whole, at };
}
export const roundRim = (r: number): Rim => ({ whole: r * 2 * Math.PI, at: t => { const a = Math.PI + t * 2 * Math.PI; const [x, z] = [-Math.sin(a), Math.cos(a)]; return [x * r, z * r, x, z]; } });

/** A cloth to the floor over a long table. */
export function tablecloth(width: number, deep: number, high: number, z: number, seed: number): Shape {
  const { whole, at: edge } = longRim(width, deep);
  const fold = pleats(seed, 8);
  const across = Math.round(whole / 1.1);
  const skirt = sheet(across, 18, (u, v) => {
    const [x, zz, ox, oz] = edge(u);
    const out = (fold(u * whole) + .75) * 1.7 * ease(.02, .8, v) + ease(.9, 1, v) * .8 * ease(0, .1, Math.min(u, 1 - u));
    return { at: [x + ox * out, high - .5 * (1 - Math.cos(Math.min(1, v * 9) * Math.PI / 2)) - v * (high - .7), z + zz + oz * out], uv: [0, 9] };
  });
  const top = sheet(across, 1, (u, v) => { const [x, zz] = edge(u); return { at: [x * v, high, z + zz * v], uv: [0, 9] }; });
  return join([top, skirt]);
}

/** A cloth over a table of any shape. `drop` is how far it hangs at each place around, `folds` how deep its folds are, and `off` how far it stands off whatever is under it. `face` gives a place on its side. */
export function draped({ whole, at }: Rim, high: number, drop: (t: number) => number, folds: number, off: number, seed: number): { shape: Shape; face: (t: number, down: number) => Vec } {
  const wave = pleats(seed, 8);
  // The end of the last fold meets the start of the first.
  const fold = (t: number) => mix(wave(t * whole), wave((t - 1) * whole), ease(.94, 1, t));
  const across = Math.round(whole / 1.1);
  const stand = (u: number, down: number) => (fold(u) + .75) * folds * ease(.6, 23, down) + off * (.5 + down * .09);
  const skirt = sheet(across, 18, (u, v) => {
    const [x, z, ox, oz] = at(u);
    const down = v * drop(u);
    const out = stand(u, down);
    return { at: [x + ox * out, high - .5 * (1 - Math.cos(Math.min(1, v * 9) * Math.PI / 2)) * Math.min(1, drop(u)) - down, z + oz * out], uv: [0, 9] };
  });
  const face = (t: number, down: number): Vec => { const [x, z, ox, oz] = at(t % 1); const out = stand(t % 1, down) + .12; return [x + ox * out, high - down, z + oz * out]; };
  return { face, shape: join([sheet(across, 1, (u, v) => { const [x, z, ox, oz] = at(u); const out = stand(u, 0); return { at: [(x + ox * out) * v, high, (z + oz * out) * v], uv: [0, 9] }; }), skirt]) };
}
/** A strip along the middle of a table, hanging over both ends. */
export function runner(half: number, high: number, wide: number, drop: number, seed: number): Shape {
  const wave = pleats(seed, 6);
  const end: [number, number][] = [[half - .4, high], [half + .5, high - .25], [half + 1, high - 1.2], [half + 1.5, high - drop * .35], [half + 2.3, high - drop * .7], [half + 3, high - drop]];
  const line = [...end.map(([x, y]) => [-x, y]).reverse(), ...[-.5, 0, .5].map(x => [x * half, high]), ...end];
  return sheet(16, line.length - 1, (u, v) => {
    const [x, y] = line[Math.round(v * (line.length - 1))];
    return { at: [x + Math.sign(x) * wave(u * wide) * .3 * ease(0, drop, high - y), y, (.5 - u) * wide], uv: [0, 9] };
  });
}

/** The top and bottom of an arch at each place across it. */
type Edge = (x: number) => [low: number, high: number];
/** Fabric gathered inside an arch. */
export function filling(half: number, edge: Edge, z: number, seed: number): Shape {
  const fold = pleats(seed, 4.4);
  return sheet(Math.round(half * 2 / 4.4 * 11), 22, (u, v) => {
    const x = mix(-half, half, u);
    const [low, high] = edge(x);
    return { at: [x, mix(high, low, v), z + fold(x) * mix(.5, 1.15, Math.sin(Math.PI * Math.min(1, v * .7 + .1)))], uv: [0, 9] };
  });
}
/** A loose length thrown over an arch: one deep swag, and a long tail down each side. */
export function scarf(half: number, top: number, z: number, seed: number): Shape {
  return join([
    swag(-half, half * .3, top, top * .2, z, seed), swag(half * .3, half, top, top * .11, z + .5, seed + 1),
    tail(-half + 2, 13, top, top * .93, z, -.06, seed + 2), tail(half - 2, 12, top, top * .7, z, .1, seed + 3), tail(half * .3, 8, top, top * .26, z + 1, .5, seed + 4),
  ]);
}
/** Two curtains inside an arch, each tied back to its side. `half` gives the arch's half width at a height. */
export function tied(half: (y: number) => number, top: number, z: number, seed: number): { cloth: Shape; ties: [x: number, y: number][] } {
  const tie = top * .44;
  const post = half(tie);
  const side = (way: number) => {
    const fold = pleats(seed + way, 1 / 5);
    return sheet(56, 40, (u, v) => {
      const y = mix(top - .8, .3, v);
      const above = Math.max(0, (y - tie) / (top - tie));
      const outer = Math.max(.3, half(y) - .4);
      const inner = Math.min(outer - .2, y > tie ? mix(post - 4.5, .2, above ** 1.5) : post - 4.5 - 5 * ease(0, .8, (tie - y) / tie));
      return { at: [way * mix(outer, inner, u), y - (y > tie ? Math.sin(Math.PI * above) * 2 * u : 0), z + fold(u) * Math.min(1.7, .5 + (outer - inner) * .05)], uv: [0, 9] };
    });
  };
  return { cloth: join([side(1), side(-1)]), ties: [[post - 2.3, tie], [-post + 2.3, tie]] };
}
/** A gathered length from a corner post, tied halfway down. */
export function corner(x: number, z: number, top: number, way: number, seed: number): Shape {
  const fold = pleats(seed, 1 / 4);
  return sheet(36, 36, (u, v) => {
    const wide = mix(15, 4, ease(0, .5, v)) + 5 * ease(.55, 1, v);
    return { at: [x - way * (u * wide), mix(top, .3, v), z + fold(u) * 1.2], uv: [0, 9] };
  });
}
/** A pleated strip around the front of a raised stage. */
export function skirt(width: number, top: number, bottom: number, z: number, seed: number): Shape {
  const fold = pleats(seed, 3.4);
  return sheet(Math.round(width / 3.4 * 9), 3, (u, v) => { const x = (u - .5) * width; return { at: [x, mix(top, bottom, v), z + (fold(x) + 1) * (.25 + v * .5)], uv: [0, 9] }; });
}
export { swag };
