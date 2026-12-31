import prices from '../content/designer-prices.json';
import { canFill, flowery, hasFlowers, type Design } from './design';
import type { Table } from './table';

/** Estimates stay hidden until the owner has checked every price. */
export const showsEstimate = prices.confirmed;

/** What the choices add up to, rounded to the nearest $50. Flowers cost more or less with how many there are and whether they are real. */
export function estimate(design: Design) {
  const flowers = prices.amount[design.amount] * prices.bloom[design.bloom];
  let total = prices.size[design.size] + prices.drape[design.drape] * (design.drape === 'flowers' ? prices.bloom[design.bloom] : 1) + prices.frame[design.frame] + prices.seat[design.seat];
  if (design.drape !== 'none') total += prices.fabric[design.fabric];
  if (canFill(design)) total += prices.fill[design.fill];
  if (design.frame !== 'none' && hasFlowers(design)) total += prices.cover[design.cover] * flowers;
  if (design.words) total += prices.sign[design.sign];
  total += [...design.marquee.replaceAll(' ', '')].length * prices.letter + (design.welcome ? prices.welcome : 0);
  for (const id of design.extras) total += prices.extras[id] * (flowery.includes(id) ? flowers : 1);
  return Math.round(total / 50) * 50;
}
/** One guest table, rounded to the nearest $5. */
export function estimateTable(table: Table) {
  const { table: each } = prices;
  const seats = table.shape === 'long' ? 10 : 8;
  let total = each.shape[table.shape] + each.linen[table.linen] + each.layer[table.layer] + each.center[table.center] * (table.shape === 'long' ? 2 : 1) * prices.amount[table.amount] * prices.bloom[table.bloom];
  total += seats * (each.charger[table.charger] + each.napkin[table.napkin] + each.chairs[table.chairs]);
  for (const id of table.touches) total += each.touches[id];
  return Math.round(total / 5) * 5;
}
