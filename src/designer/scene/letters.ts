/** Big light-up letters. Each is a few strokes, so the same lines shape the box and carry the bulbs. */
import { mix, type Vec } from './math';
import { join, sheet } from './shapes';
import type { Shape } from './engine';

type Flat = [number, number];
type Stroke = Flat[];
const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number): Flat[] =>
  Array.from({ length: 15 }, (_, i) => { const a = mix(from, to, i / 14) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const [C, S, O, U, I]: Stroke[][] = [
  [arc(.5, .5, .5, .5, 48, 312)], [[...arc(.5, .75, .44, .25, 25, 270), ...arc(.5, .25, .46, .25, 90, -155).slice(1)]], [arc(.5, .5, .5, .5, 90, 450)],
  [[[0, 1], ...arc(.5, .36, .5, .36, 180, 360), [1, 1]]], [[[.5, 0], [.5, 1]]],
];
const G: Stroke[] = [[...arc(.5, .5, .5, .5, 48, 345), [1, .47], [.58, .47]]];
const [dots, cedilla]: Stroke[][] = [[[[.22, 1.2], [.26, 1.2]], [[.74, 1.2], [.78, 1.2]]], [[[.52, -.02], [.46, -.17]]]];
/** Strokes inside a box one unit wide and tall, starting at the bottom left. */
const strokes: Record<string, Stroke[]> = {
  A: [[[0, 0], [.5, 1], [1, 0]], [[.2, .32], [.8, .32]]],
  B: [[[0, 0], [0, 1], ...arc(.55, .76, .37, .24, 90, -90), [0, .52]], [[.5, .52], ...arc(.58, .26, .42, .26, 90, -90), [0, 0]]],
  C, Ç: [...C, ...cedilla], D: [[[0, 0], [0, 1], ...arc(.4, .5, .6, .5, 90, -90), [0, 0]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, .5], [.82, .5]]], F: [[[1, 1], [0, 1], [0, 0]], [[0, .5], [.82, .5]]],
  G, Ğ: [...G, arc(.5, 1.32, .22, .14, 200, 340)], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .5], [1, .5]]],
  I, İ: [...I, [[.48, 1.2], [.52, 1.2]]], J: [[[.9, 1], [.9, .3], ...arc(.48, .3, .42, .3, 0, -165).slice(1)]],
  K: [[[0, 0], [0, 1]], [[1, 1], [0, .42]], [[.3, .6], [1, 0]]], L: [[[0, 1], [0, 0], [1, 0]]], M: [[[0, 0], [0, 1], [.5, .3], [1, 1], [1, 0]]],
  N: [[[0, 0], [0, 1], [1, 0], [1, 1]]], O, Ö: [...O, ...dots], P: [[[0, 0], [0, 1], ...arc(.55, .73, .43, .27, 90, -90), [0, .46]]],
  Q: [...O, [[.62, .3], [1, -.04]]], R: [[[0, 0], [0, 1], ...arc(.55, .74, .4, .26, 90, -90), [0, .48]], [[.45, .48], [1, 0]]],
  S, Ş: [...S, ...cedilla], T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]], U, Ü: [...U, ...dots], V: [[[0, 1], [.5, 0], [1, 1]]],
  W: [[[0, 1], [.25, 0], [.5, .7], [.75, 0], [1, 1]]], X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]], Y: [[[0, 1], [.5, .5], [1, 1]], [[.5, .5], [.5, 0]]], Z: [[[0, 1], [1, 1], [0, 0], [1, 0]]],
  0: O, 1: [[[0, .78], [.6, 1], [.6, 0]]], 2: [[...arc(.5, .7, .45, .3, 165, -35), [0, 0], [1, 0]]],
  3: [[...arc(.46, .76, .42, .24, 150, -90), ...arc(.46, .26, .48, .26, 90, -150)]], 4: [[[.72, 0], [.72, 1], [0, .32], [1, .32]]],
  5: [[[.92, 1], [.12, 1], [.06, .54], ...arc(.46, .32, .5, .32, 115, -150)]], 6: [[[.82, 1], [.3, .66], ...arc(.5, .32, .48, .32, 160, 520)]],
  7: [[[0, 1], [1, 1], [.32, 0]]], 8: [arc(.5, .76, .38, .24, -90, 270), arc(.5, .26, .48, .26, 90, 450)], 9: [[[.18, 0], [.7, .34], ...arc(.5, .68, .48, .32, -20, 340)]],
  '&': [[[1, 0], [.24, .66], [.2, .82], [.32, .97], [.5, 1], [.66, .93], [.7, .8], [.6, .66], [.12, .36], [.04, .2], [.14, .05], [.36, 0], [.6, .05], [.8, .2], [.94, .44]]],
  '+': [[[.5, .22], [.5, .78]], [[.1, .5], [.9, .5]]],
  '♥': [[[.5, .02], [.08, .5], [.02, .72], [.12, .92], [.3, .96], [.45, .86], [.5, .74], [.55, .86], [.7, .96], [.88, .92], [.98, .72], [.92, .5], [.5, .02]]],
};
const widths: Record<string, number> = { I: .02, İ: .02, 1: .34, M: .8, W: .95, '&': .72, '♥': .9, O: .72, Ö: .72, Q: .72, ' ': .1, E: .5, F: .5, L: .48, J: .46 };
const bold = .17;

/** A stroke as a box with softened edges. */
function bar(path: readonly Vec[], wide: number, deep: number): Shape {
  const [w, d, b] = [wide / 2, deep / 2, Math.min(wide, deep) * .07];
  const section: Flat[] = [[-w + b, d], [w - b, d], [w, d - b], [w, -d + b], [w - b, -d], [-w + b, -d], [-w, -d + b], [-w, d - b], [-w + b, d]];
  const last = path.length - 1;
  return join(section.slice(1).map((to, k) => {
    // Each side is its own strip, so its edges stay crisp.
    const from = section[k];
    return sheet(1, path.length + 1, (u, v) => {
      const row = Math.round(v * (path.length + 1));
      const i = Math.min(last, Math.max(0, row - 1));
      const [before, after] = [path[Math.max(0, i - 1)], path[Math.min(last, i + 1)]];
      const long = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1;
      const [ax, ay] = [(after[0] - before[0]) / long, (after[1] - before[1]) / long];
      const out = i === 0 ? -w : i === last ? w : 0;
      const open = row === 0 || row === path.length + 1 ? 0 : 1;
      const [side, z] = [mix(from[0], to[0], u) * open, mix(from[1], to[1], u) * open];
      return { at: [path[i][0] + ax * out + ay * side, path[i][1] + ay * out - ax * side, path[i][2] + z], uv: [0, 9] };
    });
  }));
}

/** Cuts a stroke at its sharp corners, so each part keeps its full width there. */
function straight(path: readonly Vec[]) {
  const parts: Vec[][] = [[path[0]]];
  for (let i = 1; i < path.length; i++) {
    parts.at(-1)!.push(path[i]);
    if (i === path.length - 1) break;
    const [a, b] = [Math.atan2(path[i][1] - path[i - 1][1], path[i][0] - path[i - 1][0]), Math.atan2(path[i + 1][1] - path[i][1], path[i + 1][0] - path[i][0])];
    if (Math.cos(a - b) < .8) parts.push([path[i]]);
  }
  return parts;
}

/** Letters standing in a row around the middle, with the place of every bulb. */
export function marquee(text: string, tall: number, most: number, floor: number, z: number): { box: Shape; bulbs: Vec[]; wide: number; tall: number } | undefined {
  const letters = [...text].filter(letter => letter === ' ' || strokes[letter]);
  if (!letters.some(letter => letter !== ' ')) return;
  const each = (letter: string) => (widths[letter] ?? .6) + bold + .17;
  const long = letters.reduce((sum, letter) => sum + each(letter), 0);
  const high = Math.min(tall, most / long);
  // Anything that hangs below a letter needs room above the floor.
  const lift = letters.some(letter => 'ÇŞQ'.includes(letter)) ? .27 : bold / 2;
  const bars: Shape[] = [];
  const bulbs: Vec[] = [];
  let x = -long / 2;
  for (const letter of letters) {
    const wide = widths[letter] ?? .6;
    for (const stroke of strokes[letter] ?? []) {
      const path = stroke.map(([px, py]): Vec => [(x + (bold + .17) / 2 + px * wide) * high, floor + (py + lift) * high, z]);
      bars.push(...straight(path).map(part => bar(part, bold * high, bold * high)));
      let left = 0;
      for (let i = 1; i < path.length; i++) {
        const far = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
        for (; left <= far; left += high * .125) {
          const at: Vec = [mix(path[i - 1][0], path[i][0], left / (far || 1)), mix(path[i - 1][1], path[i][1], left / (far || 1)), z + bold * high / 2 + .3];
          if (!bulbs.some(other => Math.hypot(other[0] - at[0], other[1] - at[1]) < high * .085)) bulbs.push(at);
        }
        left -= far;
      }
    }
    x += each(letter);
  }
  return { box: join(bars), bulbs, wide: long * high, tall: high * 1.3 };
}
export const known = (letter: string) => letter === ' ' || letter in strokes;
