/**
 * Everything a guest table can be dressed with, plus the short code that stores one.
 * It shares its flowers, colors and metals with the stage in design.ts. The same rule holds: never rename an id, because saved links hold them.
 * Nothing here is typed by the customer, so all of it is safe to email to anyone.
 */
import {
  amounts, blooms, colors, flowerOf, greens, materials, maxParts, metals, palettes, repaint, rooms,
  type AmountId, type BloomId, type Design, type GreenId, type MaterialId, type MetalId, type Part, type RoomId,
} from './design';

const named = <T extends string>(...list: readonly (readonly [T, string])[]) => list.map(([id, name]) => ({ id, name }));
type IdOf<T extends readonly { id: string }[]> = T[number]['id'];

export const shapes = named(['round', 'Round'], ['long', 'Long']);
export const linens = named(['smooth', 'Smooth'], ['velvet', 'Velvet'], ['sequin', 'Sequin']);
/** A second cloth over the first. */
export const layers = named(['none', 'None'], ['runner', 'Runner'], ['overlay', 'Overlay']);
export const centers = named(['low', 'Low flowers'], ['tall', 'Tall stand'], ['vase', 'Tall glass vase'], ['garland', 'Garland'], ['buds', 'Bud vases'], ['floating', 'Floating candles'], ['lantern', 'Lantern and flowers'], ['candelabra', 'Candelabra'], ['none', 'None']);
export const chargers = named(['none', 'None'], ['gold', 'Gold'], ['silver', 'Silver'], ['white', 'White'], ['clear', 'Clear glass']);
export const napkins = named(['none', 'None'], ['flat', 'Folded flat'], ['ring', 'In a ring'], ['fan', 'Standing fan']);
export const chairs = named(['plain', 'Left as they are'], ['sash', 'Sashes'], ['cover', 'Covers and sashes']);
export const touches = named(['votives', 'Votive candles'], ['tapers', 'Tall thin candles'], ['petals', 'Scattered petals'], ['number', 'Table number'], ['menus', 'Menu cards'], ['favors', 'Favor boxes'], ['lights', 'Fairy lights']);
export const mostTables = 99;

export type ShapeId = IdOf<typeof shapes>; export type LinenId = IdOf<typeof linens>; export type LayerId = IdOf<typeof layers>; export type CenterId = IdOf<typeof centers>;
export type ChargerId = IdOf<typeof chargers>; export type NapkinId = IdOf<typeof napkins>; export type ChairsId = IdOf<typeof chairs>; export type TouchId = IdOf<typeof touches>;
export type Table = {
  shape: ShapeId; cloth: MaterialId; linen: LinenId; layer: LayerId; layerColor: MaterialId;
  center: CenterId; metal: MetalId; amount: AmountId; parts: Part[]; green: GreenId; bloom: BloomId;
  charger: ChargerId; napkin: NapkinId; napkinColor: MaterialId; chairs: ChairsId; /** The sashes. Covers are always the color of the cloth. */ sash: MaterialId;
  touches: TouchId[]; room: RoomId; /** How many tables like this one. 0 means they don't know yet. */ count: number; seed: number;
};

const listed = (list: readonly { id: string }[], id: string) => list.some(item => item.id === id);
const nameOf = (list: readonly { id: string; name: string }[], id: string) => list.find(item => item.id === id)!.name;
/** Whether any flowers are on the table. */
export const tableFlowers = (table: Table) => table.center !== 'none';
/** Whether the metal shows anywhere. */
export const usesMetal = (table: Table) => ['low', 'tall', 'lantern', 'candelabra'].includes(table.center) || table.napkin === 'ring' || table.touches.some(id => id === 'tapers' || id === 'number');

/** The table as a decorator would write it down. */
export function tableRecipe(table: Table) {
  const lower = (text: string) => text.toLowerCase();
  const cloth = (id: MaterialId) => lower(materials[id].name);
  const lines: { label: string; value: string }[] = [];
  const add = (label: string, value: string) => { lines.push({ label, value }); };
  add('Tables', `${table.count ? `About ${table.count}` : 'Number not decided'}, ${lower(nameOf(shapes, table.shape))}`);
  if (table.room !== 'light') add('Room', nameOf(rooms, table.room));
  add('Tablecloth', `${materials[table.cloth].name}${table.linen === 'smooth' ? '' : ` ${lower(nameOf(linens, table.linen))}`}, to the floor`);
  if (table.layer !== 'none') add(nameOf(layers, table.layer), materials[table.layerColor].name);
  add('Centerpiece', `${nameOf(centers, table.center)}${['low', 'tall', 'lantern', 'candelabra'].includes(table.center) ? ` in ${lower(nameOf(metals, table.metal))}` : ''}`);
  if (tableFlowers(table)) {
    add('Flowers', `${table.parts.map(part => `${lower(colors[part.color].name)} ${flowerOf(part).plural}`).join(', ')}, ${lower(nameOf(amounts, table.amount))}${table.bloom === 'any' ? '' : ` (${lower(nameOf(blooms, table.bloom))})`}`);
    if (table.green !== 'none') add('Greenery', nameOf(greens, table.green));
  }
  if (table.charger !== 'none') add('Charger plates', nameOf(chargers, table.charger));
  if (table.napkin !== 'none') add('Napkins', `${materials[table.napkinColor].name}, ${lower(nameOf(napkins, table.napkin))}`);
  if (table.chairs !== 'plain') add('Your hall’s chairs', table.chairs === 'cover' ? `${materials[table.cloth].name} covers with ${cloth(table.sash)} sashes` : `${materials[table.sash].name} sashes`);
  if (table.touches.length) add('Extras', table.touches.map(id => lower(nameOf(touches, id))).join(', '));
  return lines;
}

/* The code: 1.shape_cloth_linen.layer_color.center_metal_amount.flower_color~….green_bloom.charger.napkin_color.chairs_color.touches.room.count.seed */
export const encodeTable = (table: Table) => [
  1, `${table.shape}_${table.cloth}_${table.linen}`, `${table.layer}_${table.layerColor}`, `${table.center}_${table.metal}_${table.amount}`,
  table.parts.map(part => `${part.flower}_${part.color}`).join('~'), `${table.green}_${table.bloom}`, table.charger, `${table.napkin}_${table.napkinColor}`,
  `${table.chairs}_${table.sash}`, table.touches.join('_') || 'none', table.room, table.count, table.seed,
].join('.');

/** Puts extras in the order the list has them, which is the order a code needs. */
export const touchesInOrder = (ids: readonly TouchId[]) => touches.map(item => item.id).filter(id => ids.includes(id));

/** Reads a code back. Anything that isn't a real, possible table returns undefined. */
export function decodeTable(code: unknown): Table | undefined {
  if (typeof code !== 'string' || code.length > 500 || !/^[\w.~-]+$/.test(code)) return;
  const fields = code.split('.');
  if (fields[0] !== '1' || fields.length !== 13) return;
  const [, base, over, middle, partList, leaves, charger, folded, seating, touchList, room, count, seed] = fields;
  const [[shape, cloth, linen], [layer, layerColor], [center, metal, amount], [green, bloom], [napkin, napkinColor], [seats, sash]] = [base, over, middle, leaves, folded, seating].map(field => field.split('_'));
  const parts = partList.split('~').map(item => { const [flower, color] = item.split('_'); return { flower, color } as Part; });
  const touchIds = touchList === 'none' ? [] : touchList.split('_');
  const lists = [[shapes, shape], [linens, linen], [layers, layer], [centers, center], [metals, metal], [amounts, amount], [greens, green], [blooms, bloom], [chargers, charger], [napkins, napkin], [chairs, seats], [rooms, room], ...touchIds.map(id => [touches, id] as const)] as const;
  if (lists.some(([list, id]) => !listed(list, id))
    || [cloth, layerColor, napkinColor, sash].some(id => !id || !Object.hasOwn(materials, id))
    || parts.length > maxParts || parts.some(part => !flowerOf(part)?.colors.includes(part.color))
    || !/^\d{1,2}$/.test(count) || !/^\d{1,3}$/.test(seed)) return;
  const table = {
    shape, cloth, linen, layer, layerColor, center, metal, amount, parts, green, bloom, charger, napkin, napkinColor, chairs: seats, sash,
    touches: touchesInOrder(touchIds as TouchId[]), room, count: +count, seed: +seed,
  } as Table;
  // Written back it must be the same code, so repeats, extra pieces and odd orders are refused.
  return encodeTable(table) === code ? table : undefined;
}

/** Recolors a table and leaves everything else alone. */
export function paintTable(table: Table, index: number, colorsOf?: Parameters<typeof repaint>[2]): Table {
  const { cloth, accent, metal, flowers: tones } = palettes[index];
  const parts = repaint(table.parts, tones, colorsOf);
  return { ...table, cloth, layerColor: accent, napkinColor: accent, sash: accent, metal, charger: table.charger === 'none' || table.charger === 'clear' ? table.charger : metal, parts };
}
/** The table in the stage's own flowers, colors, metal and room. */
export function matchStage(table: Table, stage: Design): Table {
  const accent = stage.accent === stage.drapeColor ? stage.seatColor : stage.accent;
  return {
    ...table, cloth: stage.drapeColor, layerColor: accent, napkinColor: accent, sash: accent, metal: stage.metal, charger: table.charger === 'none' || table.charger === 'clear' ? table.charger : stage.metal,
    parts: stage.parts.map(part => ({ ...part })), green: stage.green, bloom: stage.bloom, room: stage.room,
  };
}

/** Finished tables to start from. */
type Look = Omit<Table, 'seed' | 'count'>;
const look = (name: string, changes: Partial<Look> & Pick<Look, 'parts'>): { name: string; look: Look } => ({ name, look: {
  shape: 'round', cloth: 'white', linen: 'smooth', layer: 'none', layerColor: 'champagne', center: 'low', metal: 'gold', amount: '2', green: 'eucalyptus', bloom: 'any',
  charger: 'gold', napkin: 'flat', napkinColor: 'white', chairs: 'plain', sash: 'champagne', touches: ['votives'], room: 'light', ...changes,
} });
export const tableLooks = [
  look('Garden Bowl', { cloth: 'ivory', napkinColor: 'blush', sash: 'blush', layerColor: 'blush', parts: [{ flower: 'garden-rose', color: 'blush' }, { flower: 'rose', color: 'white' }, { flower: 'hydrangea', color: 'white' }] }),
  look('Tall and White', { center: 'tall', napkin: 'fan', chairs: 'cover', sash: 'champagne', parts: [{ flower: 'rose', color: 'white' }, { flower: 'hydrangea', color: 'white' }, { flower: 'orchid', color: 'white' }] }),
  look('Red and Gold', { cloth: 'champagne', layer: 'overlay', layerColor: 'red', center: 'candelabra', napkin: 'ring', napkinColor: 'red', sash: 'red', chairs: 'sash', green: 'ruscus', parts: [{ flower: 'rose', color: 'red' }, { flower: 'dahlia', color: 'burgundy' }] }),
  look('Greenery Down the Middle', { shape: 'long', center: 'garland', green: 'eucalyptus', amount: '1', napkinColor: 'sage', sash: 'sage', layerColor: 'sage', touches: ['tapers', 'menus'], parts: [{ flower: 'rose', color: 'white' }, { flower: 'ranunculus', color: 'cream' }] }),
  look('Candles on Water', { cloth: 'navy', center: 'floating', metal: 'silver', charger: 'silver', napkinColor: 'white', layerColor: 'white', sash: 'white', green: 'none', touches: ['votives', 'petals'], parts: [{ flower: 'rose', color: 'white' }, { flower: 'hydrangea', color: 'blue' }] }),
  look('Bud Vases', { shape: 'long', layer: 'runner', layerColor: 'blush', center: 'buds', napkin: 'ring', napkinColor: 'blush', sash: 'blush', touches: ['votives', 'number'], charger: 'white', parts: [{ flower: 'ranunculus', color: 'peach' }, { flower: 'rose', color: 'blush' }, { flower: 'lisianthus', color: 'white' }] }),
  look('Henna Night', { cloth: 'burgundy', linen: 'velvet', layer: 'runner', layerColor: 'gold', center: 'lantern', green: 'none', napkinColor: 'gold', napkin: 'ring', sash: 'gold', chairs: 'sash', room: 'dark', touches: ['votives', 'petals', 'favors'], parts: [{ flower: 'rose', color: 'red' }, { flower: 'carnation', color: 'burgundy' }] }),
  look('Lilac and Glass', { layer: 'overlay', layerColor: 'lavender', center: 'vase', metal: 'silver', charger: 'clear', napkin: 'fan', napkinColor: 'lavender', sash: 'lavender', chairs: 'sash', green: 'olive', parts: [{ flower: 'hydrangea', color: 'lavender' }, { flower: 'rose', color: 'purple' }, { flower: 'lisianthus', color: 'white' }] }),
  look('Champagne Sparkle', { cloth: 'champagne', linen: 'sequin', center: 'tall', charger: 'gold', napkin: 'ring', napkinColor: 'white', sash: 'white', chairs: 'cover', green: 'none', touches: ['votives', 'lights'], parts: [{ flower: 'rose', color: 'blush' }, { flower: 'peony', color: 'white' }] }),
] as const;
export const applyTableLook = (index: number, { seed = 4, count = 0 }: Partial<Pick<Table, 'seed' | 'count'>> = {}): Table => ({ ...tableLooks[index].look, touches: touchesInOrder(tableLooks[index].look.touches), parts: tableLooks[index].look.parts.map(part => ({ ...part })), seed, count });
