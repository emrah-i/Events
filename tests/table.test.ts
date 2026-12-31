import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { setTable } from '../src/designer/scene/table';
import { validateInquiry } from '../src/server/inquiry';
import { inquiryEmails } from '../src/server/notifications';
import { amounts, applyLook, decode, encode, flowerOf, greens, looks, materials, metals, palettes, rooms, type Design } from '../src/shared/design';
import { estimateTable } from '../src/shared/estimate';
import { applyTableLook, centers, chairs, chargers, decodeTable, encodeTable, layers, linens, matchStage, mostTables, napkins, paintTable, shapes, tableLooks, tableRecipe, touches, type Table } from '../src/shared/table';
import { inquiry } from './fixtures';
import { checkTables } from './stages';

const cloths = Object.keys(materials) as Table['cloth'][];
/** Every look, and every centerpiece on both shapes with everything switched on. */
const tables: Table[] = [
  ...tableLooks.map((_, i) => applyTableLook(i)),
  ...shapes.flatMap((shape, j) => centers.map((center, i): Table => ({
    ...applyTableLook((i + j) % tableLooks.length), shape: shape.id, center: center.id, cloth: cloths[(i + j) % cloths.length], linen: linens[(i + j) % 3].id, layer: layers[(i + j * 2) % 3].id, amount: amounts[i % 3].id, green: greens[(i + j) % greens.length].id,
    metal: metals[i % metals.length].id, charger: chargers[(i + j) % 5].id, napkin: napkins[(i + j) % 4].id, chairs: chairs[(i + j) % 3].id, room: rooms[i % 3].id, touches: touches.map(({ id }) => id), count: i * 12, seed: i * 90,
  }))),
];

it('gives every table a short code that reads back the same', () => {
  for (const table of tables) expect(decodeTable(encodeTable(table))).toEqual(table);
  expect(Math.max(...tables.map(table => encodeTable(table).length))).toBeLessThan(300);
  // A link saved when guest tables first opened. Never change this line.
  expect(decodeTable('1.round_ivory_smooth.none_blush.low_gold_2.garden-rose_blush~rose_white~hydrangea_white.eucalyptus_any.gold.flat_blush.plain_blush.votives.light.0.4')).toEqual(applyTableLook(0));
});

it('refuses codes that aren’t a possible table', () => {
  const code = encodeTable({ ...applyTableLook(3), count: 12 });
  const bad = ['', 'x', null, 5, `${code}.1`, `${code}\n`, code.replace('1.', '2.'), code.replace('long', 'square'), code.replace('_white_', '_constructor_'), code.replace('tapers_menus', 'menus_tapers'), code.replace('tapers', 'tapers_tapers'), code.replace('_cream', '_cream~rose_red~rose_red'),
    code.replace('ranunculus_cream', 'ranunculus_neon'), code.replace('.12.', '.012.'), code.replace('.12.', `.${mostTables + 1}.`), code.replace('.12.', '.-1.'), code.replace('garland_gold_1', 'garland_gold_1_x'), code.replace('white', '<b>')];
  for (const value of bad) { expect(value).not.toBe(code); expect(decodeTable(value), String(value)).toBeUndefined(); }
});

it('sets every table with nothing broken, off the table or out of the picture', () => checkTables(tables), 60_000);

it('always sets the same table from the same link', () => {
  expect(setTable(tables[0])).toEqual(setTable(tables[0]));
  expect(setTable({ ...tables[0], seed: 5 })).not.toEqual(setTable(tables[0]));
});

it('matches the stage, and recolors with real flower colors only', () => {
  const real = (table: Table) => { expect(decodeTable(encodeTable(table))).toEqual(table); for (const part of table.parts) expect(flowerOf(part).colors).toContain(part.color); };
  looks.forEach((_, i) => { const stage = applyLook(i); const table = matchStage(applyTableLook(0), stage); real(table); expect(table.parts).toEqual(stage.parts); expect(table.cloth).toBe(stage.drapeColor); });
  for (const table of tables) palettes.forEach((_, i) => real(paintTable(table, i)));
});

it('sends tables with the request, alone or with the stage', () => {
  const send = (changes: Record<string, string>) => { const result = validateInquiry(inquiry(changes)); if (!result.ok) throw new Error(result.message); return inquiryEmails(result.data).map(({ text }) => text); };
  const table = encodeTable({ ...applyTableLook(2), count: 14 });
  const alone = send({ table });
  expect(alone).toHaveLength(2);
  for (const text of alone) { expect(text).toContain('Tables: About 14, round'); expect(text).toContain(`See it: http`); expect(text).toContain(`/design?t=${table}\n`); expect(text).not.toContain('The stage design:'); }
  // Typed words still go only to the owner.
  const design: Design = { ...applyLook(6), words: 'Secret Words' };
  const [owner, guest] = send({ table, design: encode(design) });
  expect(owner).toContain(`/design?d=${encode(design)}&t=${table}`);
  expect(guest).not.toContain('Secret Words');
  const link = new URL(/See them: (\S+)/.exec(guest)![1]).searchParams;
  expect(decode(link.get('d'))).toMatchObject({ words: '' });
  expect(link.get('t')).toBe(table);
  expect(validateInquiry(inquiry({ table: 'http://spam.example' })).ok).toBe(false);
});

it('never says we provide tables, chairs or dishes', () => {
  for (const table of tables) {
    const text = tableRecipe(table).map(({ label, value }) => `${label}: ${value}`).join('\n');
    expect(text).not.toMatch(/rent|suppl|provide|bring|plates: white dinner|glasses/i);
    if (table.chairs !== 'plain') expect(text).toContain('Your hall’s chairs');
  }
});

it('adds up an estimate for every table', () => {
  for (const table of tables) { const total = estimateTable(table); expect(total % 5).toBe(0); expect(total).toBeGreaterThan(0); }
});

it('has a picture for every choice', () => {
  const small = [...tableLooks.map((_, i) => `table-${i}`), ...([['linen', linens], ['layer', layers], ['center', centers], ['charger', chargers], ['napkin', napkins], ['chairs', chairs], ['touch', touches]] as const).flatMap(([kind, items]) => items.filter(({ id }) => id !== 'none').map(({ id }) => `${kind}-${id}`))];
  for (const name of small) expect(existsSync(`public/designer/${name}.webp`), name).toBe(true);
});
