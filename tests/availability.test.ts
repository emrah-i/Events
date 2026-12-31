import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import file from '../src/content/availability.json';
import { everything, menuFrom, problems, type Availability } from '../src/shared/availability';
import { applyLook, applyPalette, canPrint, decode, encode, firstDesign, hardToRead, looks, palettes, settled, type Design } from '../src/shared/design';
import { applyTableLook, centers, decodeTable, encodeTable, linens, paintTable, tableLooks, touches, type Table } from '../src/shared/table';
import { designs } from './designs';

/** A copy of the full list with some choices switched off. */
function without(...paths: string[]) {
  const switches = structuredClone(everything()) as Record<string, any>;
  for (const path of paths) {
    const keys = path.split('.');
    const last = keys.pop()!;
    const at = keys.reduce((inside, key) => inside[key], switches);
    expect(at, path).toHaveProperty([last]);
    at[last] = false;
  }
  return switches as Availability;
}
/** Only these stay on in one section. */
function only(section: string, ...keep: string[]) {
  const switches = structuredClone(everything()) as Record<string, any>;
  for (const key of Object.keys(switches[section])) switches[section][key] = keep.includes(key);
  return switches as Availability;
}
const tables: Table[] = [...tableLooks.map((_, i) => applyTableLook(i)), ...centers.map(({ id }, i): Table => ({ ...applyTableLook(i), center: id, linen: linens[i % 3].id, touches: touches.map(item => item.id) }))];
const nameOf = (item: { name: string }) => item.name;

it('has a switch for everything on the menu, and nothing else', () => {
  expect(problems(file)).toEqual([]);
});

it('explains every choice in designer.md', () => {
  const guide = readFileSync('designer.md', 'utf8');
  const names = (value: object): string[] => Object.entries(value).flatMap(([key, inner]) => typeof inner === 'object' ? [key, ...names(inner)] : [key]);
  for (const name of names(file)) expect(guide.includes(`\`${name}\``) || new RegExp(`\\b${name}\\b`, 'i').test(guide), name).toBe(true);
});

it('says what is wrong with a file in plain words', () => {
  const broken = without() as Record<string, any>;
  broken.arches.rign = true;
  delete broken.metals.gold;
  broken.seats.sofa = 'true';
  broken.colours = {};
  broken.flowerColors.rose.beige = true;
  expect(problems(broken)).toEqual([
    '"colours" isn’t a section. Check the spelling.', '"metals" is missing "gold".', '"arches" → "rign" isn’t on the menu. Check the spelling.',
    '"seats" → "sofa" must be true or false, without quotes.', '"flowerColors → rose" → "beige" isn’t on the menu. Check the spelling.',
  ]);
  expect(problems(only('metals'))).toEqual(['"metals" needs at least one true.']);
  expect(problems(only('extras'))).toEqual([]);
  // Swags and panels share a color, and so do ottomans and the head table.
  expect(problems({ ...only('fabricColors', 'white'), panelColors: only('panelColors', 'navy').panelColors })).toHaveLength(1);
  expect(problems({ ...only('seatColors', 'white'), tableclothColors: { ...everything().tableclothColors as object, smooth: only('seatColors', 'navy').seatColors } })).toHaveLength(1);
  expect(problems([])).toHaveLength(1);
  expect(problems({}).length).toBeGreaterThan(30);
});

it('leaves every design alone while everything is on', () => {
  const menu = menuFrom(everything());
  for (const design of designs) expect(menu.offered(design)).toEqual({ design: settled(design), missing: [] });
  for (const table of tables) expect(menu.offeredTable(table)).toEqual({ table, missing: [] });
  expect(menu.looks).toEqual(looks);
  expect(menu.tableLooks).toEqual(tableLooks);
  expect(menu.colorwaysFor(firstDesign)).toEqual(palettes);
  expect(menu.colorwaysForTable(tables[0])).toEqual(palettes);
  palettes.forEach((_, i) => { expect(menu.paint(firstDesign, i)).toEqual(applyPalette(firstDesign, i)); expect(menu.paintTable(tables[0], i)).toEqual(paintTable(tables[0], i)); });
});

it('swaps what is off for the closest thing that is on, and names it', () => {
  const red: Design = { ...applyLook(1), marquee: 'LOVE', sign: 'neon', words: 'Hi' };
  const swap = (...paths: string[]) => menuFrom(without(...paths)).offered(red);
  expect(swap('flowerColors.rose.red')).toMatchObject({ design: { parts: [{ flower: 'rose', color: 'burgundy' }, { flower: 'dahlia' }] }, missing: ['Red roses'] });
  expect(swap('flowers.rose')).toMatchObject({ missing: ['Roses'] });
  expect(swap('flowers.rose').design.parts[0]).toMatchObject({ flower: 'carnation', color: 'red' });
  expect(swap('fabricColors.red')).toMatchObject({ design: { accent: 'burgundy' }, missing: ['Red fabric'] });
  expect(swap('stageSizes.medium')).toMatchObject({ design: { size: 's' }, missing: ['Medium stage'] });
  expect(swap('arches.arch')).toMatchObject({ design: { frame: 'ring' }, missing: ['Tall arch'] });
  expect(swap('extras.carpet', 'writing.marquee')).toMatchObject({ design: { extras: ['candles', 'floor'], marquee: '' }, missing: ['Light-up letters', 'Carpet'] });
  expect(swap('neonColors.warm')).toMatchObject({ missing: ['Warm white neon'] });
  // Something that doesn’t show in this design can go without a word.
  expect(swap('panelColors.red', 'balloonColors.white', 'uplightColors.warm', 'tablecloths.velvet')).toEqual({ design: { ...red, uplight: 'white' }, missing: [] });
  // A panel is swapped for another panel.
  expect(menuFrom(without('arches.wavy')).offered({ ...firstDesign, frame: 'wavy' }).design.frame).toBe('panels');
  const table = applyTableLook(8);
  expect(menuFrom(without('tableclothColors.sequin.champagne', 'chargers.gold')).offeredTable(table)).toMatchObject({ table: { linen: 'sequin', charger: 'silver' }, missing: ['Gold charger plates', 'Champagne sequin tablecloth'] });
  expect(menuFrom(without('tableclothColors.velvet.champagne')).offeredTable(table)).toEqual({ table, missing: [] });
});

it('changes printed lettering when there is nothing left to print on', () => {
  const printed = applyLook(6);
  expect(menuFrom(without('archFills.cover')).offered(printed)).toMatchObject({ design: { fill: 'drape', sign: 'cutout', words: printed.words }, missing: ['Fitted cover in the arch', 'Printed lettering'] });
  const vinyl = { ...only('signs', 'vinyl'), archFills: only('archFills', 'open').archFills };
  expect(menuFrom(vinyl).offered(printed).design).toMatchObject({ fill: 'open', sign: 'none' });
  expect(menuFrom(vinyl).signsFor(firstDesign)).toEqual([expect.objectContaining({ id: 'none' })]);
  // The new lettering color still stands out.
  expect(hardToRead(menuFrom(only('letterColors', 'white', 'ivory', 'navy')).offered(printed).design)).toBe(false);
});

it('takes a colorway off the list by itself, or when a color it needs is off', () => {
  const names = (...paths: string[]) => menuFrom(without(...paths)).colorwaysFor(firstDesign).map(nameOf);
  expect(names('colorways.all-white')).toEqual(palettes.map(nameOf).filter(name => name !== 'All white'));
  expect(names('fabricColors.navy')).not.toContain('Navy and gold');
  expect(names('metals.silver')).not.toContain('Powder blue');
  // There are no balloons on this stage, so their colors don’t matter.
  expect(names('balloonColors.navy')).toContain('Navy and gold');
  expect(menuFrom(without('balloonColors.navy')).colorwaysFor({ ...firstDesign, extras: ['balloons'] }).map(nameOf)).not.toContain('Navy and gold');
  expect(menuFrom(without('stageLooks.henna-night')).looks.map(nameOf)).not.toContain('Henna Night');
  expect(menuFrom(without('stageLooks.henna-night')).tableLooks.map(nameOf)).toContain('Henna Night');
  expect(menuFrom(without('seats.throne')).looks.map(nameOf)).not.toContain('Henna Night');
});

it('only says fresh or silk when that is all there is', () => {
  const { offered, blooms } = menuFrom(without('flowerTypes.fresh'));
  expect(blooms.map(({ id }) => id)).toEqual(['silk']);
  expect(offered(firstDesign)).toEqual({ design: { ...firstDesign, bloom: 'silk' }, missing: [] });
  expect(offered({ ...firstDesign, bloom: 'fresh' }).missing).toEqual(['Fresh flowers']);
});

it('never offers anything that is off, whatever is switched', () => {
  let state = 7;
  const next = () => (state = state * 48271 % 2147483647) / 2147483647;
  const scramble = (value: any): any => typeof value === 'boolean' ? next() < .4 : Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, scramble(inner)]));
  let tried = 0;
  for (let i = 0; tried < 60 && i < 4000; i++) {
    const switches = Object.fromEntries(Object.entries(everything()).map(([name, list]) => { let made = scramble(list); while (problems({ ...everything(), [name]: made }).length) made = scramble(list); return [name, made]; })) as Record<string, any>;
    if (problems(switches).length) continue;
    tried++;
    const menu = menuFrom(switches);
    const flowersOn = (parts: Design['parts'], label: string) => { expect(parts.length, label).toBeGreaterThan(0); for (const { flower, color } of parts) expect(switches.flowers[flower] && switches.flowerColors[flower][color], label).toBe(true); };
    const listed = (list: readonly { id: string }[], id: string, label: string) => expect(list.map(item => item.id), label).toContain(id);
    for (const design of designs.filter((_, at) => at % 5 === i % 5)) {
      const { design: swapped } = menu.offered(design);
      const label = `${encode(design)} → ${encode(swapped)}`;
      // It is a possible design, with nothing left to replace.
      expect(decode(encode(swapped)), label).toEqual(swapped);
      expect(menu.offered(swapped), label).toEqual({ design: swapped, missing: [] });
      flowersOn(swapped.parts, label);
      for (const [list, id] of [[menu.sizes, swapped.size], [menu.rooms, swapped.room], [menu.drapes, swapped.drape], [menu.frames, swapped.frame], [menu.fills, swapped.fill], [menu.covers, swapped.cover], [menu.metals, swapped.metal], [menu.fabrics, swapped.fabric], [menu.signsFor(swapped), swapped.sign], [menu.seats, swapped.seat], [menu.greens, swapped.green], [menu.amounts, swapped.amount], [menu.blooms, swapped.bloom], [menu.neons, swapped.neon], [menu.uplights, swapped.uplight]] as const) listed(list, id, label);
      for (const field of ['drapeColor', 'accent', 'fillColor', 'seatColor', 'carpet', 'ink'] as const) listed(menu.clothsFor(swapped, field), swapped[field], `${field}: ${label}`);
      for (const id of swapped.balloons) listed(menu.clothsFor(swapped, 'balloons'), id, label);
      for (const id of swapped.extras) expect(switches.extras[id], label).toBe(true);
      expect(swapped.sign === 'vinyl' && !canPrint(swapped), label).toBe(false);
      for (const item of menu.colorwaysFor(swapped)) flowersOn(menu.paint(swapped, palettes.indexOf(item)).parts, item.name);
    }
    for (const table of tables) {
      const { table: swapped } = menu.offeredTable(table);
      const label = `${encodeTable(table)} → ${encodeTable(swapped)}`;
      expect(decodeTable(encodeTable(swapped)), label).toEqual(swapped);
      expect(menu.offeredTable(swapped), label).toEqual({ table: swapped, missing: [] });
      flowersOn(swapped.parts, label);
      for (const field of ['cloth', 'layerColor', 'sash', 'napkinColor'] as const) listed(menu.clothsForTable(swapped, field), swapped[field], `${field}: ${label}`);
      for (const [list, id] of [[menu.shapes, swapped.shape], [menu.linens, swapped.linen], [menu.layers, swapped.layer], [menu.chairs, swapped.chairs], [menu.centers, swapped.center], [menu.napkins, swapped.napkin], [menu.chargers, swapped.charger]] as const) listed(list, id, label);
    }
  }
  expect(tried).toBe(60);
});
