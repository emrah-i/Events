import { expect } from 'vitest';
import { mostPoints } from '../src/designer/scene/engine';
import { compose, type Stage } from '../src/designer/scene/stage';
import { setTable } from '../src/designer/scene/table';
import { encode, hasFlowers, type Design } from '../src/shared/design';
import { encodeTable, tableFlowers, type Table } from '../src/shared/table';

/** One bad number spoils the sum, which is much quicker than checking each. */
const finite = (list: ArrayLike<number>) => { let sum = 0; for (let i = 0; i < list.length; i++) sum += list[i]; return Number.isFinite(sum); };

/** Nothing broken, floating below the floor or out of the picture. */
function check(stage: Stage, name: string, flowers: boolean, floor: number) {
  expect(stage.points.length, name).toBeLessThanOrEqual(mostPoints);
  expect(stage.flowers > 0, name).toBe(flowers);
  expect(stage.flowers, name).toBeLessThan(2600);
  for (const { shape, copies } of stage.pieces) {
    expect(finite(copies), name).toBe(true);
    if (typeof shape === 'string') {
      let [lowest, farthest] = [Infinity, 0];
      for (let i = 0; i < copies.length; i += 16) {
        lowest = Math.min(lowest, copies[i + 7]);
        farthest = Math.max(farthest, Math.abs(copies[i + 3] - stage.center[0]));
      }
      expect(lowest, name).toBeGreaterThan(floor);
      expect(farthest, name).toBeLessThan(stage.wide + .5);
    } else {
      // Sharp corners may have no direction at a closed end, but every point must be a real place.
      expect(finite(shape.position) && finite(shape.normal), name).toBe(true);
      expect(shape.position.length / 3, name).toBeLessThan(shape.index instanceof Uint16Array ? 65_536 : Infinity);
    }
  }
}
// The evening has everything the day has, plus the lamps and the glow.
/** Half of the stages go in each test file, so they run side by side. */
export function checkStages(designs: readonly Design[]) {
  // With a raised stage, the room's own floor is nine inches lower.
  for (const design of designs) check(compose(design, true), encode(design), hasFlowers(design), design.extras.includes('riser') ? -.9 : 0);
}
export function checkTables(tables: readonly Table[]) {
  // Flowers on a table stay on it.
  for (const table of tables) check(setTable(table, true), encodeTable(table), tableFlowers(table), 2.9);
}
