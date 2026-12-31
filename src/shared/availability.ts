/**
 * What customers can pick right now. The switches are in src/content/availability.json, and designer.md explains them.
 * Only the designer uses it, through src/designer/menu.ts. Saved links still open after a choice is switched off, with the closest choice in its place.
 */
import {
  amounts, applyLook, applyPalette, blooms, canFill, canPrint, colors, covers, drapes, extras, fabrics, fills, flowerOf, flowers, frames, greens, hardToRead, hasFlowers, isPanel, isTable, isWall, lights, looks, materials, metals,
  palettes, readable, rooms, scripts, seats, settled, signs, signSizes, sizes, usesFabric, type BloomId, type ColorId, type Design, type FlowerId, type LightId, type MaterialId, type Part,
} from './design';
import { applyTableLook, centers, chairs, chargers, layers, linens, matchStage, napkins, paintTable, shapes, tableFlowers, tableLooks, touches, usesMetal, type LinenId, type Table } from './table';

type Switches = Record<string, boolean>;
export type Availability = Record<string, Switches | Record<string, Switches>>;
/** `key` is the name in the file, when the id is only a letter or a number. */
type Named = { id: string; name: string; key?: string };

const keyOf = ({ id, key }: Named) => key ?? id;
const slug = (name: string) => name.toLowerCase().replaceAll(' ', '-');
const byName = (list: readonly { id?: string; name: string }[]): Named[] => list.map(({ id, name }, index) => ({ id: id ?? String(index), name, key: slug(name) }));
const palette = (list: Record<string, { name: string }>): Named[] => Object.entries(list).map(([id, { name }]) => ({ id, name }));
/** Leaving something out is always possible, so it has no switch. */
const some = (list: readonly Named[], without = 'none') => list.filter(({ id }) => id !== without);
const cloths = palette(materials);
const glows = palette(lights);

/** Every section of the file and what belongs in it. First what stages and tables share, then stages, then tables. */
const sections = {
  colorways: byName(palettes), metals, rooms, flowers, flowerAmounts: byName(amounts), flowerTypes: some(blooms, 'any'), greenery: some(greens),
  stageLooks: byName(looks), stageSizes: byName(sizes), backdrops: some(drapes), arches: some(frames), archFills: some(fills, 'open'), archFlowers: some(covers),
  fabrics, fabricColors: cloths, shimmerColors: cloths, panelColors: cloths,
  signs: some(signs), letterStyles: scripts, letterSizes: byName(signSizes), letterColors: cloths, neonColors: glows, writing: [{ id: 'marquee', name: 'Light-up letters' }, { id: 'welcome', name: 'Welcome sign' }],
  seats: some(seats), seatColors: cloths, extras, uplightColors: glows, carpetColors: cloths, balloonColors: cloths,
  tableLooks: byName(tableLooks), tableShapes: shapes, tablecloths: linens, layers: some(layers), layerColors: cloths, chairs: some(chairs, 'plain'), sashColors: cloths,
  centerpieces: some(centers), tableExtras: touches, napkins: some(napkins), napkinColors: cloths, chargers: some(chargers),
} satisfies Record<string, readonly Named[]>;
export type Section = keyof typeof sections;
/** Sections that go inside another choice: the colors of each flower, and of each kind of tablecloth. */
const nested = {
  flowerColors: flowers.map(({ id, colors: list }) => ({ id: id as string, items: list.map((color): Named => ({ id: color, name: colors[color].name })) })),
  tableclothColors: linens.map(({ id }) => ({ id: id as string, items: cloths })),
};
/** The designer hides these when nothing in them is on. Every other section needs at least one choice. */
const optional: readonly string[] = ['colorways', 'greenery', 'stageLooks', 'arches', 'archFills', 'archFlowers', 'signs', 'writing', 'seats', 'extras', 'tableLooks', 'layers', 'chairs', 'centerpieces', 'tableExtras', 'napkins', 'chargers'] satisfies Section[];
/** Sizes and amounts, where the closest choice is the one beside it. */
const inSteps: readonly Section[] = ['stageSizes', 'flowerAmounts', 'letterSizes'];

/** A list of colors in the file, and what it colors. */
const dyes = {
  fabricColors: 'fabric', shimmerColors: 'shimmer wall', panelColors: 'panels', seatColors: 'seats', carpetColors: 'carpet', balloonColors: 'balloons', letterColors: 'lettering',
  layerColors: 'runner or overlay', napkinColors: 'napkins', sashColors: 'sashes', 'tableclothColors.smooth': 'tablecloth', 'tableclothColors.velvet': 'velvet tablecloth', 'tableclothColors.sequin': 'sequin tablecloth',
} as const satisfies Partial<Record<Section | `tableclothColors.${LinenId}`, string>>;
type Dye = keyof typeof dyes;
/** The lists each color of a design has to be in. None when that color doesn't show. */
const stageDyes = {
  drapeColor: design => design.drape === 'shimmer' ? ['shimmerColors'] : ['pleats', 'swags', 'curtains'].includes(design.drape) ? ['fabricColors'] : [],
  accent: design => [...['swags', 'curtains'].includes(design.drape) || design.frame === 'canopy' || design.extras.includes('bows') ? ['fabricColors' as const] : [], ...isPanel(design) ? ['panelColors' as const] : []],
  fillColor: design => canFill(design) && !['open', 'greenery'].includes(design.fill) ? ['fabricColors'] : [],
  seatColor: design => [...isTable(design) ? ['tableclothColors.smooth' as const] : [], ...design.seat !== 'none' && !isTable(design) || design.extras.includes('poufs') ? ['seatColors' as const] : []],
  carpet: design => design.extras.includes('carpet') ? ['carpetColors'] : [],
  balloons: design => design.extras.includes('balloons') ? ['balloonColors'] : [],
  ink: design => ['none', 'neon'].includes(design.sign) ? [] : ['letterColors'],
} satisfies Record<string, (design: Design) => Dye[]>;
const tableDyes = {
  cloth: table => [`tableclothColors.${table.linen}`],
  layerColor: table => table.layer === 'none' ? [] : ['layerColors'],
  sash: table => table.chairs === 'plain' ? [] : ['sashColors'],
  napkinColor: table => table.napkin === 'none' ? [] : ['napkinColors'],
} satisfies Record<string, (table: Table) => Dye[]>;

/** The whole file with everything switched on, for tests and for adding new choices. */
export const everything = (): Availability => {
  const all = (list: readonly Named[]) => Object.fromEntries(list.map(item => [keyOf(item), true]));
  return { ...Object.fromEntries(Object.entries(sections).map(([name, list]) => [name, all(list)])), ...Object.fromEntries(Object.entries(nested).map(([name, list]) => [name, Object.fromEntries(list.map(({ id, items }) => [id, all(items)]))])) };
};

/** What is wrong with the file, in plain words. The build stops if there is anything. */
export function problems(given: unknown): string[] {
  const found: string[] = [];
  const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
  if (!isObject(given)) return ['The file must be a list of sections.'];
  const check = (path: string, value: unknown, keys: readonly string[], atLeastOne: boolean) => {
    if (!isObject(value)) { found.push(`"${path}" is missing.`); return; }
    for (const key of keys) if (!Object.hasOwn(value, key)) found.push(`"${path}" is missing "${key}".`); else if (typeof value[key] !== 'boolean') found.push(`"${path}" → "${key}" must be true or false, without quotes.`);
    for (const key of Object.keys(value)) if (!keys.includes(key)) found.push(`"${path}" → "${key}" isn’t on the menu. Check the spelling.`);
    if (atLeastOne && !keys.some(key => value[key] === true)) found.push(`"${path}" needs at least one true.`);
  };
  for (const name of Object.keys(given)) if (!(name in sections) && !(name in nested)) found.push(`"${name}" isn’t a section. Check the spelling.`);
  for (const [name, list] of Object.entries(sections)) check(name, given[name], list.map(keyOf), !optional.includes(name));
  for (const [name, list] of Object.entries(nested)) {
    const section = given[name];
    if (!isObject(section)) { found.push(`"${name}" is missing.`); continue; }
    for (const id of Object.keys(section)) if (!list.some(item => item.id === id)) found.push(`"${name}" → "${id}" isn’t on the menu. Check the spelling.`);
    for (const { id, items } of list) check(`${name} → ${id}`, section[id], items.map(keyOf), true);
  }
  // One color picker covers both of these when a customer has both, so they need a color in common.
  const on = (section: unknown) => cloths.filter(({ id }) => isObject(section) && section[id] === true);
  const share = (a: unknown, b: unknown) => !on(a).length || !on(b).length || on(a).some(item => on(b).includes(item));
  if (!share(given.fabricColors, given.panelColors)) found.push('"fabricColors" and "panelColors" need at least one color that is true in both, since swags and panels share a color.');
  if (!share(given.seatColors, isObject(given.tableclothColors) ? given.tableclothColors.smooth : undefined)) found.push('"seatColors" and "tableclothColors → smooth" need at least one color that is true in both, since ottomans match the head table.');
  return found;
}

/** What to offer when a color is off, best first. Picked by eye: measuring turned red roses hot pink. */
const nearColors: Record<ColorId | MaterialId, string> = {
  white: 'ivory cream champagne blush', ivory: 'white champagne cream blush', cream: 'white blush peach yellow', champagne: 'ivory gold blush white',
  blush: 'pink peach rose cream ivory champagne white', pink: 'blush mauve peach fuchsia coral', rose: 'blush burgundy champagne ivory', mauve: 'pink blush lavender burgundy',
  peach: 'blush coral cream pink', coral: 'peach pink red fuchsia', fuchsia: 'pink red coral purple', yellow: 'cream peach white', gold: 'champagne ivory white', red: 'burgundy coral fuchsia rose', burgundy: 'red mauve rose purple',
  lavender: 'purple mauve blue blush', purple: 'lavender burgundy navy blue', blue: 'lavender navy white', navy: 'blue black purple green', sage: 'green champagne ivory', green: 'sage navy black', black: 'navy green burgundy',
};
const nearLights: Record<LightId, string> = { warm: 'white amber', white: 'warm blue', pink: 'red purple', red: 'pink amber', amber: 'warm red', green: 'blue white', blue: 'purple white', purple: 'blue pink' };
/** How far one color is from another: 0 is the same, and anything not listed comes last. */
const apart = (near: string, from: string, to: string) => { const at = near.split(' ').indexOf(to); return from === to ? 0 : at < 0 ? 20 : at + 1; };
const closest = <T,>(list: readonly T[], far: (item: T) => number) => list.reduce((best, item) => far(item) < far(best) ? item : best);

/** Reads the switches. It expects a file that `problems` has nothing to say about. */
export function menuFrom(switches: Availability) {
  const switchOf = (section: Section, id: string) => (sections[section] as readonly Named[]).find(item => item.id === id);
  /** Anything without a switch, such as "None", is always on. */
  const on = (section: Section, id: string) => { const item = switchOf(section, id); return !item || (switches[section] as Switches)[keyOf(item)] === true; };
  const pick = <T extends { id: string }>(section: Section, list: readonly T[]) => list.filter(({ id }) => on(section, id));
  const colorsOf = ({ flower }: { flower: FlowerId }): readonly ColorId[] => flowerOf({ flower }).colors.filter(color => (switches.flowerColors as Record<string, Switches>)[flower][color]);
  const flowersOn = pick('flowers', flowers);
  /** Every flower in every color that is on. */
  const bunches: readonly Part[] = flowersOn.flatMap(({ id }) => colorsOf({ flower: id }).map(color => ({ flower: id, color })));

  const dyed = (dye: Dye, id: string) => { const [section, kind] = dye.split('.'); return (kind ? (switches[section] as Record<string, Switches>)[kind] : switches[section] as Switches)[id] === true; };
  const swatches = (Object.keys(materials) as MaterialId[]).map(id => ({ id, name: materials[id].name, tone: materials[id].tone }));
  const inAll = (list: readonly Dye[]) => swatches.filter(({ id }) => list.every(dye => dyed(dye, id)));
  const glowsIn = (section: 'neonColors' | 'uplightColors') => (Object.keys(lights) as LightId[]).filter(id => on(section, id)).map(id => ({ id, name: lights[id].name, tone: lights[id].tone }));
  const neons = glowsIn('neonColors');
  const uplights = glowsIn('uplightColors');
  const inks = inAll(['letterColors']).map(({ id }) => id);
  // With only one of the two on, that is what they get, so "Not sure yet" goes.
  const sure = pick('flowerTypes', some(blooms, 'any'));
  const bloomsOn = sure.length > 1 ? [...blooms] : blooms.filter(({ id }) => sure.some(item => item.id === id));

  /** Replaces what is off in one design and notes the names of what was replaced. */
  function fixer() {
    const missing = new Set<string>();
    const say = (name: string) => { missing.add(name); };
    /** One choice from a list. It is only noted when it shows in this design. `like` finds a closer match than the first one on. */
    function swap<T extends Named>(section: Section, list: readonly T[], id: T['id'], shows = true, call = (name: string) => name, like: (id: T['id']) => unknown = () => 0): T['id'] {
      if (on(section, id)) return id;
      const at = list.findIndex(item => item.id === id);
      if (shows) say(call(list[at].name));
      const open = list.filter(item => on(section, item.id) && switchOf(section, item.id));
      if (!open.length) return list.find(item => on(section, item.id))!.id;
      if (inSteps.includes(section)) return closest(open, item => Math.abs(list.indexOf(item) - at)).id;
      return (open.find(item => like(item.id) === like(id)) ?? open[0]).id;
    }
    function dye(id: MaterialId, uses: readonly Dye[]): MaterialId {
      const off = uses.filter(use => !dyed(use, id));
      if (!off.length) return id;
      for (const use of off) say(`${materials[id].name} ${dyes[use]}`);
      return closest(inAll(uses), item => apart(nearColors[id], id, item.id)).id;
    }
    function glow(id: LightId, list: typeof neons, shows: boolean, thing: string): LightId {
      if (list.some(item => item.id === id)) return id;
      if (shows) say(`${lights[id].name} ${thing}`);
      return closest(list, item => apart(nearLights[id], id, item.id)).id;
    }
    function bloom(id: BloomId, shows: boolean): BloomId {
      if (bloomsOn.some(item => item.id === id)) return id;
      if (shows && id !== 'any') say(`${blooms.find(item => item.id === id)!.name} flowers`);
      return bloomsOn[0].id;
    }
    function bunch(parts: readonly Part[], shows: boolean): Part[] {
      const made: Part[] = [];
      const has = (list: readonly Part[], { flower, color }: Part) => list.some(part => part.flower === flower && part.color === color);
      for (const part of parts) {
        if (has(bunches, part)) { made.push(part); continue; }
        const { plural, width } = flowerOf(part);
        const whole = !on('flowers', part.flower);
        if (shows) say(whole ? plural[0].toUpperCase() + plural.slice(1) : `${colors[part.color].name} ${plural}`);
        // The same flower in the closest color. When the flower itself is off, one that isn't here yet, close in color and size.
        const far = (other: Part) => apart(nearColors[part.color], part.color, other.color) * 4 + (whole ? Math.abs(flowerOf(other).width - width) * 3 + (parts.some(({ flower }) => flower === other.flower) ? 100 : 0) : other.flower === part.flower ? 0 : 200);
        const free = bunches.filter(other => !has(parts, other) && !has(made, other));
        if (free.length) made.push({ ...closest(free, far) });
      }
      return made;
    }
    return { say, swap, dye, glow, bloom, bunch, missing };
  }

  /** The same stage with anything switched off replaced by the closest thing that is on, and the names of what was replaced. */
  function offered(design: Design): { design: Design; missing: string[] } {
    const { say, swap, dye, glow, bloom, bunch, missing } = fixer();
    let next = settled(design);
    const set = (patch: Partial<Design>) => { next = { ...next, ...patch }; };
    set({ size: swap('stageSizes', sizes, next.size, true, name => `${name} stage`), room: swap('rooms', rooms, next.room) });
    set({ drape: swap('backdrops', drapes, next.drape, true, undefined, drape => isWall({ drape })), frame: swap('arches', frames, next.frame, true, name => ['Heart', 'Hexagon'].includes(name) ? `${name} arch` : name, frame => isPanel({ frame })) });
    set({ metal: swap('metals', metals, next.metal, true, name => `${name} metal`), fill: swap('archFills', fills, next.fill, canFill(next), name => `${name} in the arch`) });
    set({ cover: swap('archFlowers', covers, next.cover, next.frame !== 'none', name => `Arch flowers (${name.toLowerCase()})`), fabric: swap('fabrics', fabrics, next.fabric, usesFabric(next), name => `${name} fabric`) });

    const printed = next.sign === 'vinyl' && !canPrint(next);
    // Whatever it was printed on is gone, so the lettering changes too.
    if (printed || !on('signs', next.sign)) {
      say(signs.find(({ id }) => id === next.sign)!.name);
      set({ sign: signsFor(next).find(({ id }) => id !== 'none' && (id !== 'vinyl' || canPrint(next)))?.id ?? 'none' });
    }
    const lettered = next.sign !== 'none';
    set({ script: swap('letterStyles', scripts, next.script, lettered, name => `${name} lettering`), signSize: swap('letterSizes', signSizes, next.signSize, lettered, name => `${name} lettering`) });
    for (const { id, name } of sections.writing) if (next[id as 'marquee' | 'welcome'] && !on('writing', id)) { say(name); set({ [id]: '' }); }

    set({ seat: swap('seats', seats, next.seat, true, undefined, seat => isTable({ seat })) });
    for (const id of next.extras) if (!on('extras', id)) say(extras.find(item => item.id === id)!.name);
    set({ extras: next.extras.filter(id => on('extras', id)) });

    const blooming = hasFlowers(next);
    set({ amount: swap('flowerAmounts', amounts, next.amount, blooming, name => `${name} flowers`), bloom: bloom(next.bloom, blooming), green: swap('greenery', greens, next.green, blooming), parts: bunch(next.parts, blooming) });

    const color = (field: 'drapeColor' | 'accent' | 'fillColor' | 'seatColor' | 'carpet') => dye(next[field], stageDyes[field](next));
    set({ drapeColor: color('drapeColor'), accent: color('accent'), fillColor: color('fillColor'), seatColor: color('seatColor'), carpet: color('carpet') });
    set({ balloons: [dye(next.balloons[0], stageDyes.balloons(next)), dye(next.balloons[1], stageDyes.balloons(next))] });
    set({ uplight: glow(next.uplight, uplights, next.extras.includes('uplights'), 'uplights'), neon: glow(next.neon, neons, next.sign === 'neon', 'neon') });
    const ink = dye(next.ink, stageDyes.ink(next));
    // A new lettering color still has to stand out.
    if (ink !== next.ink) { set({ ink }); if (hardToRead(next)) next = readable(next, inks); }
    return { design: next, missing: [...missing] };
  }

  /** The same for a guest table. */
  function offeredTable(table: Table): { table: Table; missing: string[] } {
    const { say, swap, dye, bloom, bunch, missing } = fixer();
    let next = table;
    const set = (patch: Partial<Table>) => { next = { ...next, ...patch }; };
    set({
      shape: swap('tableShapes', shapes, next.shape, true, name => `${name} tables`), room: swap('rooms', rooms, next.room), linen: swap('tablecloths', linens, next.linen, true, name => `${name} tablecloth`),
      layer: swap('layers', layers, next.layer), chairs: swap('chairs', chairs, next.chairs), center: swap('centerpieces', centers, next.center),
      napkin: swap('napkins', napkins, next.napkin, true, name => `Napkins (${name.toLowerCase()})`), charger: swap('chargers', chargers, next.charger, true, name => `${name} charger plates`),
    });
    for (const id of next.touches) if (!on('tableExtras', id)) say(touches.find(item => item.id === id)!.name);
    set({ touches: next.touches.filter(id => on('tableExtras', id)) });
    const blooming = tableFlowers(next);
    set({ metal: swap('metals', metals, next.metal, usesMetal(next), name => `${name} metal`), amount: swap('flowerAmounts', amounts, next.amount, blooming, name => `${name} flowers`), bloom: bloom(next.bloom, blooming), green: swap('greenery', greens, next.green, blooming), parts: bunch(next.parts, blooming) });
    const color = (field: keyof typeof tableDyes) => dye(next[field], tableDyes[field](next));
    set({ cloth: color('cloth'), layerColor: color('layerColor'), sash: color('sash'), napkinColor: color('napkinColor') });
    return { table: next, missing: [...missing] };
  }

  const signsOn = pick('signs', signs);
  /** Printed lettering needs something smooth: a panel, or an arch that can take a fitted cover. */
  const signsFor = (design: Design) => signsOn.filter(({ id }) => id !== 'vinyl' || canPrint(design) || canFill(design) && on('archFills', 'cover'));
  /** Plates that match the metal are only swapped for ones that are on. */
  const plated = (next: Table, before: Table) => on('chargers', next.charger) ? next : { ...next, charger: before.charger };
  const paint = (design: Design, index: number) => applyPalette(design, index, colorsOf, inks);
  const paintedTable = (table: Table, index: number) => plated(paintTable(table, index, colorsOf), table);
  const colorways = pick('colorways', palettes.map((item, index) => ({ id: String(index), item }))).map(({ item }) => item);

  return {
    offered, offeredTable, paint, paintTable: paintedTable, has: on, colorsOf, flowers: flowersOn, bunches, blooms: bloomsOn, inks, neons, uplights, signsFor,
    /** A look or a set of colors is only offered whole, so it always comes out as pictured. */
    looks: looks.filter((_, index) => on('stageLooks', String(index)) && !offered(applyLook(index)).missing.length),
    tableLooks: tableLooks.filter((_, index) => on('tableLooks', String(index)) && !offeredTable(applyTableLook(index)).missing.length),
    colorwaysFor: (design: Design) => colorways.filter(item => !offered(paint(design, palettes.indexOf(item))).missing.length),
    colorwaysForTable: (table: Table) => colorways.filter(item => !offeredTable(paintedTable(table, palettes.indexOf(item))).missing.length),
    matchStage: (table: Table, design: Design) => offeredTable(plated(matchStage(table, design), table)).table,
    /** The colors to pick from for one part of a design. */
    clothsFor: (design: Design, field: keyof typeof stageDyes) => inAll(stageDyes[field](design)),
    clothsForTable: (table: Table, field: keyof typeof tableDyes) => inAll(tableDyes[field](table)),
    metals: pick('metals', metals), rooms: pick('rooms', rooms), amounts: pick('flowerAmounts', amounts), greens: pick('greenery', greens),
    sizes: pick('stageSizes', sizes), drapes: pick('backdrops', drapes), frames: pick('arches', frames), fills: pick('archFills', fills), covers: pick('archFlowers', covers), fabrics: pick('fabrics', fabrics),
    signs: signsOn, scripts: pick('letterStyles', scripts), signSizes: pick('letterSizes', signSizes), seats: pick('seats', seats), extras: pick('extras', extras),
    shapes: pick('tableShapes', shapes), linens: pick('tablecloths', linens), layers: pick('layers', layers), chairs: pick('chairs', chairs), centers: pick('centerpieces', centers),
    touches: pick('tableExtras', touches), napkins: pick('napkins', napkins), chargers: pick('chargers', chargers),
  };
}
