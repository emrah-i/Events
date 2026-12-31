import { expect } from 'vitest';
import { inside } from '../src/designer/scene/furniture';
import { compose } from '../src/designer/scene/stage';
import { amounts, applyLook, covers, drapes, encode, fills, frames, scripts, seats, signs, signSizes, sizes, type Design } from '../src/shared/design';

/** Narrow and roomy arches are mixed, because each group is held to the same average. The last group takes every arch not named, so a new one is never missed. */
const named = [['ring', 'moon', 'triple', 'wavy'], ['arch', 'heart', 'canopy', 'layered'], ['square', 'hexagon', 'half', 'fan']];
export const groups = [...named.map(ids => frames.filter(({ id }) => ids.includes(id))), frames.filter(({ id }) => !named.flat().includes(id))];

/** Every arch meets every backdrop and every seat, with the rest taking turns. Four files share the arches, so they run at the same time. */
export function checkSigns(some: readonly (typeof frames)[number][]) {
  const wordings = ['Love', 'Ayşe & Çağrı', 'Happily Ever After 12.09.2027 With Love'];
  let above = 0;
  let count = 0;
  some.forEach(frame => drapes.forEach((drape, d) => seats.forEach((seat, s) => {
    const f = frames.indexOf(frame);
    const n = f + d + s;
    const design: Design = { ...applyLook(2), frame: frame.id, drape: drape.id, seat: seat.id, cover: covers[(n + f) % 6].id, fill: fills[(n + d) % 6].id, size: sizes[n % 4].id, amount: amounts[n % 3].id, sign: signs[1 + n % 4].id, signSize: signSizes[(f + s) % 3].id,
      script: scripts[(d + s) % 3].id, words: wordings[n % 3], extras: ([[], ['balloons', 'bows'], ['hanging', 'candelabra'], ['chandelier', 'bulbs', 'butterflies']] as const)[(d + f) % 4].slice() };
    const { sign, tall, center, wide } = compose(design);
    const name = `${frame.id} ${drape.id} ${seat.id} ${encode(design)}`;
    expect(sign, name).toBeDefined();
    const { x, y, wide: across, high, line, blocks, low, above: over, letter } = sign!;
    for (let i = 0; i <= 20; i++) for (const [px, py] of [[i / 20 - .5, -.5], [i / 20 - .5, .5], [-.5, i / 20 - .5], [.5, i / 20 - .5]]) {
      const at = [x + px * across, y + py * high] as const;
      if (!inside(line, ...at)) throw new Error(`${name} leaves the arch at ${at}`);
      if (blocks.some(block => Math.hypot(block.x - at[0], block.y - at[1]) < block.r)) throw new Error(`${name} is hidden at ${at}`);
    }
    expect(y - high / 2, name).toBeGreaterThanOrEqual(low);
    expect(letter, name).toBeGreaterThan(over ? 2 : 3.9);
    // And inside the picture.
    expect((y + high / 2) / 10, name).toBeLessThan(center[1] + tall / 2);
    expect(Math.abs(x) + across / 2, name).toBeLessThan(wide * 10);
    count++;
    if (over) above++;
    // With a low seat, only a small stage or long wording may send them up there.
    if (['none', 'sofa', 'chaise'].includes(seat.id) && design.size !== 's' && design.words === 'Love') expect(over, name).toBe(false);
  })));
  expect(above / count).toBeLessThan(.35);
}
