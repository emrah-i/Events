/** Finds the best place for the words: inside the arch, above the seats, and clear of flowers, balloons and candles. */
import type { ScriptId } from '../../shared/design';
import { inside } from './furniture';
import { mix } from './math';

type Flat = [number, number];
/** Something in front that would hide the words. */
export type Block = { x: number; y: number; r: number };
/** `letter` is the size of the type, in inches. */
export type Spot = { x: number; y: number; wide: number; high: number; letter: number };

/** How much of its sheet the lettering may fill. */
export const sheet = { wide: .92, high: .9 } as const;
export const lineHeight: Record<ScriptId, number> = { script: 1.12, serif: 1.2, modern: 1.2 };
export const mostLines = 3;

/** Splits words over a number of lines of about the same length. */
export function rowsOf(text: string, count: number, measure: (text: string) => number) {
  const goal = measure(text) / count;
  const rows = [''];
  for (const word of text.split(/\s+/)) {
    const longer = `${rows.at(-1)} ${word}`.trim();
    if (rows.at(-1) && rows.length < count && measure(longer) > goal * 1.12) rows.push(word); else rows[rows.length - 1] = longer;
  }
  return rows;
}

/** About how wide capitals, small letters, digits and spaces are, as shares of the type size. The drawing itself measures exactly. */
const widths: Record<ScriptId, readonly [number, number, number, number]> = { script: [.86, .40, .48, .24], serif: [.74, .54, .60, .25], modern: [.72, .57, .62, .25] };
const guess = (script: ScriptId) => (text: string) => [...text].reduce((sum, letter) => sum + widths[script][letter === ' ' ? 3 : /\d/.test(letter) ? 2 : letter === letter.toLowerCase() ? 1 : 0], 0);

/** Room kept free around the words, in inches. */
export const margin = 2.5;
/** Whether a sign this big fits inside the outline without touching anything. */
export function fits(line: readonly Flat[], blocks: readonly Block[], low: number, x: number, y: number, wide: number, high: number) {
  const [w, h] = [wide / 2 + margin, high / 2 + margin];
  if (y - high / 2 < low) return false;
  if (blocks.some(block => Math.hypot(Math.max(0, Math.abs(block.x - x) - w), Math.max(0, Math.abs(block.y - y) - h)) < block.r)) return false;
  // No corner of the outline may poke in, such as the dip at the top of a heart.
  if (line.some(([px, py]) => Math.abs(px - x) < w && Math.abs(py - y) < h)) return false;
  for (let i = 0; i <= 6; i++) {
    const t = i / 3 - 1;
    if (!inside(line, x + t * w, y + h) || !inside(line, x + t * w, y - h) || !inside(line, x + w, y + t * h) || !inside(line, x - w, y + t * h)) return false;
  }
  return true;
}

/** `share` is how much of the room the customer wants to fill. Letters below `smallest` count as no room at all. */
export function fit(text: string, script: ScriptId, line: readonly Flat[], blocks: readonly Block[], low: number, most: number, share: number, smallest: number): Spot | undefined {
  const [xs, ys] = [0, 1].map(k => line.map(point => point[k]));
  const [left, right, top] = [Math.min(...xs), Math.max(...xs), Math.max(...ys)];
  const [middle, half] = [(left + right) / 2, (right - left) / 2];
  const measure = guess(script);
  const shapes = Array.from({ length: Math.min(mostLines, text.split(/\s+/).length) }, (_, i) => rowsOf(text, i + 1, measure))
    .map(rows => ({ wide: Math.max(...rows.map(measure)) / sheet.wide, high: rows.length * lineHeight[script] / sheet.high }));
  const search = (from: number) => {
    let best: (Spot & { score: number }) | undefined;
    for (const shape of shapes) for (let k = -4; k <= 4; k++) for (let y = from + 3; y < top; y += 2) {
      const x = middle + k * half * .09;
      // The middle looks best, so moving away has to be worth it.
      const taste = (1 - Math.abs(k) * .035) * (1 - .3 * Math.abs(y - (from + top) / 2) / (top - from));
      const works = (letter: number) => fits(line, blocks, from, x, y, shape.wide * letter, shape.high * letter);
      const limit = Math.min(most / shape.wide, 26);
      let small = Math.max(.6, (best?.score ?? 0) / taste * 1.001);
      if (small > limit || !works(small)) continue;
      let big = limit;
      if (works(big)) small = big;
      else for (let i = 0; i < 9; i++) { const half = (small + big) / 2; if (works(half)) small = half; else big = half; }
      best = { x, y, wide: shape.wide * small, high: shape.high * small, letter: small, score: small * taste };
    }
    return best;
  };
  const found = search(low);
  // Too small to read means there is no room here.
  if (!found || found.letter < smallest) return;
  const size = Math.max(share, smallest / found.letter);
  return { x: found.x, y: found.y, wide: found.wide * size, high: found.high * size, letter: found.letter * size };
}
export const box = (left: number, right: number, bottom: number, top: number): Flat[] => [[left, bottom], [left, mix(bottom, top, .5)], [left, top], [right, top], [right, mix(bottom, top, .5)], [right, bottom]];
