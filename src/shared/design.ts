/**
 * Everything a stage can be made of, plus the short code that stores one.
 * The designer, the emails and the tests all read this file, so a choice only has to change here.
 * Saved links hold these ids. Never rename one. If the code's format has to change, start it with a new number and keep reading the old one.
 */

/** Flower colors, as four tones from the lightest petal edge to the deepest fold. */
export const colors = {
  white: { name: 'White', tones: ['#fffefa', '#fbf8f0', '#ece4d0', '#bdb38f'] },
  cream: { name: 'Cream', tones: ['#fffaf0', '#f9ecd5', '#ead3ac', '#c5a574'] },
  blush: { name: 'Blush', tones: ['#fdeee9', '#f6d3cb', '#e6b0a7', '#c0817a'] },
  pink: { name: 'Pink', tones: ['#fbd3de', '#f2a5bb', '#de7898', '#ad4a6c'] },
  fuchsia: { name: 'Hot pink', tones: ['#f47fb1', '#de3f86', '#b9226a', '#7f1249'] },
  peach: { name: 'Peach', tones: ['#ffe2cb', '#fac29c', '#ea9a70', '#bd6a45'] },
  coral: { name: 'Coral', tones: ['#ffab97', '#f77f69', '#db5846', '#a03529'] },
  yellow: { name: 'Yellow', tones: ['#fff0a3', '#fcd34d', '#e9ae22', '#b57b12'] },
  red: { name: 'Red', tones: ['#e8505a', '#c81e32', '#9c1023', '#630815'] },
  burgundy: { name: 'Burgundy', tones: ['#a3395a', '#7c1c3b', '#591028', '#350817'] },
  mauve: { name: 'Dusty mauve', tones: ['#e9cfd6', '#cfa3b0', '#b07d8d', '#815363'] },
  lavender: { name: 'Lavender', tones: ['#ebdff6', '#cdb5e6', '#a98bcb', '#78599e'] },
  purple: { name: 'Purple', tones: ['#a987d0', '#7f55b0', '#5c3689', '#3a1d5c'] },
  blue: { name: 'Blue', tones: ['#cbdcf5', '#94b4e6', '#6489c8', '#3d5c98'] },
} as const;
export type ColorId = keyof typeof colors;
const usual = ['white', 'cream', 'blush', 'pink', 'fuchsia', 'peach', 'coral', 'yellow', 'red', 'burgundy', 'mauve', 'lavender', 'purple'] as const;

export type FlowerId = 'rose' | 'garden-rose' | 'peony' | 'hydrangea' | 'lisianthus' | 'ranunculus' | 'carnation' | 'dahlia' | 'lily' | 'orchid';
type Flower = { id: FlowerId; name: string; plural: string; /** Width of one open bloom, in inches. */ width: number; colors: readonly ColorId[] };
export const flowers: readonly Flower[] = [
  { id: 'rose', name: 'Rose', plural: 'roses', width: 3.6, colors: [...usual, 'blue'] },
  { id: 'garden-rose', name: 'Garden rose', plural: 'garden roses', width: 4.4, colors: ['white', 'cream', 'blush', 'pink', 'peach', 'coral', 'yellow', 'burgundy', 'mauve'] },
  { id: 'peony', name: 'Peony', plural: 'peonies', width: 5, colors: ['white', 'blush', 'pink', 'fuchsia', 'coral', 'burgundy'] },
  { id: 'hydrangea', name: 'Hydrangea', plural: 'hydrangeas', width: 6.6, colors: ['white', 'blue', 'pink', 'lavender', 'purple'] },
  { id: 'lisianthus', name: 'Lisianthus', plural: 'lisianthus', width: 3.4, colors: ['white', 'cream', 'blush', 'pink', 'peach', 'lavender', 'purple'] },
  { id: 'ranunculus', name: 'Ranunculus', plural: 'ranunculus', width: 3, colors: ['white', 'cream', 'blush', 'pink', 'fuchsia', 'peach', 'coral', 'yellow', 'red', 'burgundy'] },
  { id: 'carnation', name: 'Carnation', plural: 'carnations', width: 3.2, colors: ['white', 'cream', 'blush', 'pink', 'fuchsia', 'peach', 'red', 'burgundy', 'lavender', 'purple'] },
  { id: 'dahlia', name: 'Dahlia', plural: 'dahlias', width: 4.8, colors: ['white', 'cream', 'blush', 'pink', 'peach', 'coral', 'yellow', 'red', 'burgundy', 'purple'] },
  { id: 'lily', name: 'Lily', plural: 'lilies', width: 6, colors: ['white', 'pink', 'fuchsia', 'yellow', 'burgundy'] },
  { id: 'orchid', name: 'Orchid', plural: 'orchids', width: 4, colors: ['white', 'blush', 'fuchsia', 'lavender', 'purple', 'yellow'] },
];

/** Cloth, panel, carpet and balloon colors. */
export const materials = {
  white: { name: 'White', tone: '#f7f5f1' }, ivory: { name: 'Ivory', tone: '#f1e6d2' }, champagne: { name: 'Champagne', tone: '#dcc49d' },
  blush: { name: 'Blush', tone: '#efc9c4' }, rose: { name: 'Dusty rose', tone: '#c58690' }, red: { name: 'Red', tone: '#a8172b' },
  burgundy: { name: 'Burgundy', tone: '#64182f' }, lavender: { name: 'Lavender', tone: '#c6b3dc' }, purple: { name: 'Purple', tone: '#6d4893' },
  blue: { name: 'Powder blue', tone: '#b7cbdd' }, navy: { name: 'Navy', tone: '#25345c' }, sage: { name: 'Sage', tone: '#a4b49a' },
  green: { name: 'Forest', tone: '#2c4a3a' }, gold: { name: 'Gold', tone: '#b98d4b' }, black: { name: 'Black', tone: '#27232a' },
} as const;
export type MaterialId = keyof typeof materials;
/** Colors of light, for neon signs and uplights. */
export const lights = {
  warm: { name: 'Warm white', tone: '#ffdca3' }, white: { name: 'White', tone: '#f2f6ff' }, pink: { name: 'Pink', tone: '#ff8fc0' }, red: { name: 'Red', tone: '#ff4a48' },
  amber: { name: 'Amber', tone: '#ffa53b' }, green: { name: 'Green', tone: '#6fdc8c' }, blue: { name: 'Blue', tone: '#6ea8ff' }, purple: { name: 'Purple', tone: '#b184ff' },
} as const;
export type LightId = keyof typeof lights;

const named = <T extends string>(...list: readonly (readonly [T, string])[]) => list.map(([id, name]) => ({ id, name }));
type IdOf<T extends readonly { id: string }[]> = T[number]['id'];

/** `width` and `height` are the draped wall, in inches. */
export const sizes = [
  { id: 's', name: 'Small', width: 96, height: 96 }, { id: 'm', name: 'Medium', width: 144, height: 108 }, { id: 'l', name: 'Large', width: 192, height: 120 }, { id: 'x', name: 'Extra large', width: 240, height: 132 },
] as const;
export const drapes = named(['pleats', 'Straight pleats'], ['swags', 'Pleats and swags'], ['curtains', 'Tied-back curtains'], ['flowers', 'Flower wall'], ['greenery', 'Greenery wall'], ['shimmer', 'Shimmer wall'], ['none', 'None']);
export const fabrics = named(['smooth', 'Smooth'], ['sheer', 'Sheer'], ['velvet', 'Velvet']);
export const rooms = named(['light', 'Light hall'], ['dark', 'Dark ballroom'], ['garden', 'Garden']);
export const frames = named(['ring', 'Round arch'], ['arch', 'Tall arch'], ['square', 'Square arch'], ['panels', 'Arched panels'], ['wavy', 'Wavy panels'], ['heart', 'Heart'], ['hexagon', 'Hexagon'], ['triple', 'Three arches'], ['fan', 'Fan panels'], ['canopy', 'Four-post canopy'], ['screen', 'Patterned screen'], ['moon', 'Crescent moon'], ['half', 'Half arches'], ['layered', 'Stepped arch'], ['none', 'None']);
/** What fills an open arch. */
export const fills = named(['open', 'Open'], ['cover', 'Fitted cover'], ['drape', 'Gathered fabric'], ['scarf', 'Loose drape'], ['tied', 'Tied curtains'], ['greenery', 'Greenery']);
export const metals = named(['gold', 'Gold'], ['silver', 'Silver'], ['white', 'White']);
export const covers = named(['corners', 'Two clusters'], ['top', 'Across the top'], ['full', 'All the way around'], ['side', 'One side'], ['base', 'At the base'], ['none', 'No flowers']);
export const amounts = named(['1', 'Light'], ['2', 'Full'], ['3', 'Extra full']);
export const blooms = named(['any', 'Not sure yet'], ['fresh', 'Fresh'], ['silk', 'Silk']);
export const greens = named(['none', 'None'], ['eucalyptus', 'Eucalyptus'], ['ruscus', 'Ruscus'], ['olive', 'Olive'], ['fern', 'Fern'], ['babys-breath', 'Baby’s breath']);
export const seats = named(['sofa', 'Sofa'], ['chairs', 'Two chairs'], ['table', 'Head table'], ['sweetheart', 'Table for two'], ['chaise', 'Curved sofa'], ['throne', 'Throne chair'], ['peacock', 'Peacock chair'], ['none', 'None']);
export const extras = named(['candles', 'Candles'], ['floor', 'Flowers on the floor'], ['pillars', 'Flower pillars'], ['bulbs', 'String lights'], ['balloons', 'Balloons'], ['carpet', 'Carpet'], ['riser', 'Raised stage'],
  ['fairy', 'Fairy light curtain'], ['uplights', 'Colored uplights'], ['chandelier', 'Chandelier'], ['hanging', 'Hanging flowers'], ['candelabra', 'Tall candelabra'], ['lanterns', 'Lanterns'], ['cake', 'Cake display'], ['petals', 'Scattered petals'], ['butterflies', 'Paper butterflies'], ['towers', 'Flower columns'], ['front', 'Flowers along the front'], ['bows', 'Fabric bows'], ['poufs', 'Round ottomans'], ['aisle', 'Aisle flowers'], ['trees', 'Flower trees']);
/** How the words on the backdrop are made. */
export const signs = named(['none', 'None'], ['vinyl', 'Printed lettering'], ['cutout', 'Raised letters'], ['neon', 'Neon sign'], ['acrylic', 'Acrylic sign']);
export const scripts = named(['script', 'Handwritten'], ['serif', 'Classic'], ['modern', 'Modern']);
export const signSizes = named(['1', 'Small'], ['2', 'Medium'], ['3', 'Large']);
/** The longest wording for each place it can go. */
export const wordLimits = { words: 40, marquee: 8, welcome: 60 } as const;

export type SizeId = IdOf<typeof sizes>; export type DrapeId = IdOf<typeof drapes>; export type FrameId = IdOf<typeof frames>; export type MetalId = IdOf<typeof metals>;
export type CoverId = IdOf<typeof covers>; export type AmountId = IdOf<typeof amounts>; export type GreenId = IdOf<typeof greens>; export type SeatId = IdOf<typeof seats>; export type ExtraId = IdOf<typeof extras>;
export type FabricId = IdOf<typeof fabrics>; export type RoomId = IdOf<typeof rooms>; export type FillId = IdOf<typeof fills>; export type BloomId = IdOf<typeof blooms>; export type SignId = IdOf<typeof signs>; export type ScriptId = IdOf<typeof scripts>; export type SignSizeId = IdOf<typeof signSizes>;
export type Part = { flower: FlowerId; color: ColorId };
export type Design = {
  size: SizeId; drape: DrapeId; drapeColor: MaterialId; /** Swags, curtains, or arched panels. */ accent: MaterialId;
  frame: FrameId; metal: MetalId; cover: CoverId; amount: AmountId; parts: Part[]; green: GreenId;
  seat: SeatId; seatColor: MaterialId; extras: ExtraId[]; carpet: MaterialId; balloons: [MaterialId, MaterialId];
  /** Another number scatters the flowers another way. */ seed: number;
  room: RoomId; fabric: FabricId; fill: FillId; fillColor: MaterialId; bloom: BloomId; uplight: LightId;
  sign: SignId; script: ScriptId; ink: MaterialId; neon: LightId; signSize: SignSizeId;
  /** Typed by the customer: the sign on the backdrop, light-up letters, and the welcome sign. Never email these to an address nobody has checked. */
  words: string; marquee: string; welcome: string;
};
/** What a link from before these choices existed looks like. */
const plain = { room: 'light', fabric: 'smooth', fill: 'open', fillColor: 'white', bloom: 'any', uplight: 'warm', sign: 'none', script: 'script', ink: 'gold', neon: 'warm', signSize: '2', words: '', marquee: '', welcome: '' } as const;
export const maxParts = 3;
export const partNames = ['Main', 'Second', 'Third'] as const;

const find = <T extends { id: string }>(list: readonly T[], id: string) => list.find(item => item.id === id);
const listed = (list: readonly { id: string }[], id: string) => list.some(item => item.id === id);
export const sizeOf = (design: Pick<Design, 'size'>) => find(sizes, design.size)!;
export const flowerOf = (part: Pick<Part, 'flower'>) => find(flowers, part.flower)!;
export const materialOf = (id: MaterialId) => materials[id];
/** Whether the second color shows anywhere. */
export const usesAccent = (design: Pick<Design, 'drape' | 'frame' | 'extras'>) => ['swags', 'curtains'].includes(design.drape) || isPanel(design) || design.frame === 'canopy' || design.extras.includes('bows');
/** Panels are solid already. Other arches can be filled. */
export const isPanel = (design: Pick<Design, 'frame'>) => ['panels', 'wavy', 'fan', 'layered'].includes(design.frame);
export const canFill = (design: Pick<Design, 'frame'>) => !isPanel(design) && !['none', 'canopy', 'screen', 'moon', 'half'].includes(design.frame);
/** Whether there is a smooth face to print on. */
export const canPrint = (design: Pick<Design, 'frame' | 'fill'>) => isPanel(design) && design.frame !== 'fan' || canFill(design) && design.fill === 'cover';
export const isTable = (design: Pick<Design, 'seat'>) => design.seat === 'table' || design.seat === 'sweetheart';
export const isWall = (design: Pick<Design, 'drape'>) => ['flowers', 'greenery', 'shimmer'].includes(design.drape);
export const usesFabric = (design: Pick<Design, 'drape' | 'frame' | 'fill'>) => ['pleats', 'swags', 'curtains'].includes(design.drape) || canFill(design) && ['drape', 'tied'].includes(design.fill) || design.frame === 'canopy';
/** Extras made of flowers. */
export const flowery: readonly ExtraId[] = ['floor', 'pillars', 'hanging', 'towers', 'front', 'aisle', 'trees'];
/** Whether any flowers are left in the design. */
export const hasFlowers = (design: Design) => design.cover !== 'none' && design.frame !== 'none' || design.drape === 'flowers' || isTable(design) || design.extras.some(id => flowery.includes(id));

/** How bright a color looks, from 0 to 1. */
const brightness = (tone: string) => [.2126, .7152, .0722].reduce((sum, share, i) => sum + share * (parseInt(tone.slice(1 + i * 2, 3 + i * 2), 16) / 255) ** 2.2, 0);
/** Whether the lettering is too close in color to what is behind it. Neon glows, and an acrylic sign brings its own board. `above` is for words that hang over the arch, with only the room behind them. */
export function hardToRead(design: Design, above = false) {
  if (design.sign !== 'vinyl' && design.sign !== 'cutout' || !design.words) return false;
  const leaves = '#35502a';
  const wall = { light: '#dbd4cb', dark: '#4b4244', garden: '#8fa28c' }[design.room];
  const behind = above ? wall : isPanel(design) ? materials[design.accent].tone
    : canFill(design) && design.fill === 'greenery' ? leaves : canFill(design) && ['cover', 'drape'].includes(design.fill) ? materials[design.fillColor].tone
    : design.drape === 'flowers' ? colors[design.parts[0].color].tones[1] : design.drape === 'greenery' ? leaves
    : design.drape !== 'none' ? materials[design.drapeColor].tone : wall;
  const [dark, light] = [brightness(materials[design.ink].tone), brightness(behind)].sort((a, b) => a - b);
  return (light + .05) / (dark + .05) < 1.8;
}
/** The same stage with lettering that can be read. The chosen color stays when it already can. `from` holds the colors lettering comes in. */
export function readable(design: Design, from = Object.keys(materials) as readonly MaterialId[]): Design {
  const metal: MaterialId = design.metal === 'gold' ? 'gold' : 'black';
  const ink = ([design.ink, metal, 'white', 'black', 'gold', ...from] as MaterialId[]).filter(id => from.includes(id));
  return { ...design, ink: ink.find(id => !hardToRead({ ...design, ink: id, sign: 'cutout', words: 'A' })) ?? design.ink };
}
/** Printed lettering needs a smooth face. This keeps the sign one that can be made when the arch behind it changes. */
export const settled = (design: Design): Design => design.sign === 'vinyl' && !canPrint(design) ? { ...design, sign: 'cutout' } : design;

/** Letters the light-up letters come in. */
export const marqueeLetters = 'ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789&+♥ ';
/** Tidies typed words and drops what a sign can't show. Web addresses are refused, so a link can't be used to advertise. */
export function tidyWords(field: keyof typeof wordLimits, text: string) {
  let words = text.normalize('NFC').replace(/['`]/g, '’');
  if (field === 'marquee') words = [...words.toUpperCase()].filter(letter => marqueeLetters.includes(letter)).join('');
  else words = words.replace(/[^\p{L}\p{M}\p{N} &+’.,!?♥•·/-]/gu, '').replace(/(\p{L})\.(?=\p{L}{2})/gu, '$1. ').replace(/\/{2,}/g, '/');
  return [...words.replace(/\s+/g, ' ').trim()].slice(0, wordLimits[field]).join('').trim();
}
export const wordsOf = (design: Design) => ({ sign: design.sign === 'none' ? '' : design.words, marquee: design.marquee, welcome: design.welcome });
export const hasWords = (design: Design) => Object.values(wordsOf(design)).some(Boolean);
/** The same stage with nothing in it that somebody typed. */
export const withoutWords = (design: Design): Design => ({ ...design, words: '', marquee: '', welcome: '' });

const lower = (text: string) => text.toLowerCase();
/**
 * The design as a decorator would write it down.
 * Without `typed`, every word comes from the lists above, so it is safe to email to anyone. With it, the customer's own wording is there too.
 */
export function recipe(design: Design, typed = false) {
  const name = (list: readonly { id: string; name: string }[], id: string) => find(list, id)!.name;
  const cloth = (id: MaterialId) => lower(materials[id].name);
  const { width, height } = sizeOf(design);
  const lines = [{ label: 'Size', value: `${name(sizes, design.size)}, about ${width / 12} feet wide and ${height / 12} feet tall` }];
  const add = (label: string, value: string) => { lines.push({ label, value }); };
  if (design.room !== 'light') add('Room', name(rooms, design.room));
  const fabric = design.fabric === 'smooth' ? '' : `, ${lower(name(fabrics, design.fabric))} fabric`;
  if (isWall(design)) add('Backdrop', `${name(drapes, design.drape)}${design.drape === 'shimmer' ? ` in ${cloth(design.drapeColor)}` : ''}`);
  else if (design.drape !== 'none') add('Draping', `${name(drapes, design.drape)} in ${cloth(design.drapeColor)}${['swags', 'curtains'].includes(design.drape) ? ` with ${cloth(design.accent)}` : ''}${fabric}`);
  if (design.frame !== 'none') {
    add('Arch', isPanel(design) ? `${name(frames, design.frame)} in ${cloth(design.accent)}` : `${name(frames, design.frame)} in ${lower(name(metals, design.metal))}${design.frame === 'canopy' ? ` with ${cloth(design.accent)} fabric` : ''}`);
    if (canFill(design) && design.fill !== 'open') add('In the arch', design.fill === 'greenery' ? 'Greenery' : `${name(fills, design.fill)} in ${cloth(design.fillColor)}`);
    add('On the arch', design.cover === 'none' ? 'No flowers' : `Flowers: ${lower(name(covers, design.cover))}, ${lower(name(amounts, design.amount))}`);
  }
  if (hasFlowers(design)) {
    add('Flowers', `${design.parts.map(part => `${lower(colors[part.color].name)} ${flowerOf(part).plural}`).join(', ')}${design.bloom === 'any' ? '' : ` (${lower(name(blooms, design.bloom))})`}`);
    if (design.green !== 'none') add('Greenery', name(greens, design.green));
  }
  const said = (words: string) => typed ? `: “${words}”` : '';
  if (design.sign !== 'none' && design.words) add('Backdrop sign', `${name(signs, design.sign)}, ${lower(name(signSizes, design.signSize))}, ${lower(name(scripts, design.script))}, in ${design.sign === 'neon' ? lower(lights[design.neon].name) : cloth(design.ink)}${said(design.words)}`);
  if (design.marquee) add('Light-up letters', `${[...design.marquee.replaceAll(' ', '')].length} letters${said(design.marquee)}`);
  if (design.welcome) add('Welcome sign', `On an easel${said(design.welcome)}`);
  if (design.seat !== 'none') add('In front', isTable(design) ? `Your hall’s ${design.seat === 'table' ? 'table' : 'table for two'}, dressed in ${cloth(design.seatColor)} with flowers` : `${name(seats, design.seat)} in ${cloth(design.seatColor)}`);
  if (design.extras.length) add('Extras', design.extras.map(id => id === 'carpet' ? `${cloth(design.carpet)} carpet` : id === 'uplights' ? `${lower(lights[design.uplight].name)} uplights` : id === 'cake' ? 'display for your cake' : id === 'bows' ? `${cloth(design.accent)} fabric bows` : id === 'poufs' ? `${cloth(design.seatColor)} ottomans`
    : id === 'balloons' ? `${[...new Set(design.balloons)].map(cloth).join(' and ')} balloons` : lower(name(extras, id))).join(', '));
  return lines;
}

/** Typed words as letters that are safe in a link. */
const pack = (words: string) => btoa(String.fromCharCode(...new TextEncoder().encode(words))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
const open = (packed: string) => { try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(packed.replaceAll('-', '+').replaceAll('_', '/')), letter => letter.charCodeAt(0))); } catch { return; } };

/* The code: 1.size.drape_color_accent.frame_metal.cover_amount.flower_color~….green.seat_color.extras.carpet.balloon_balloon.seed */
const encodeFirst = (design: Design) => [
  1, design.size, `${design.drape}_${design.drapeColor}_${design.accent}`, `${design.frame}_${design.metal}`, `${design.cover}_${design.amount}`,
  design.parts.map(part => `${part.flower}_${part.color}`).join('~'), design.green, `${design.seat}_${design.seatColor}`,
  design.extras.join('_') || 'none', design.carpet, design.balloons.join('_'), design.seed,
].join('.');
/* Then, starting with 2: .room_fabric_bloom_uplight.fill_color.sign_script_ink_neon_size.words.marquee.welcome */
export const encode = (design: Design) => [
  encodeFirst(design).replace(/^1/, '2'), [design.room, design.fabric, design.bloom, design.uplight].join('_'), `${design.fill}_${design.fillColor}`,
  [design.sign, design.script, design.ink, design.neon, design.signSize].join('_'), pack(design.words), pack(design.marquee), pack(design.welcome),
].join('.');

/** Reads a code back. Anything that isn't a real, possible design returns undefined. */
export function decode(code: unknown): Design | undefined {
  if (typeof code !== 'string' || code.length > 1200 || !/^[\w.~-]+$/.test(code)) return;
  const fields = code.split('.');
  const first = fields[0] === '1' && fields.length === 12;
  if (!first && !(fields[0] === '2' && fields.length === 18)) return;
  const [, size, cloth, arch, flowersOn, partList, green, seating, extraList, carpet, balloons, seed, setting = '', filling = '', signing = '', ...typed] = fields;
  const [[drape, drapeColor, accent], [frame, metal], [cover, amount], [seat, seatColor], balloon] = [cloth, arch, flowersOn, seating, balloons].map(field => field.split('_'));
  const parts = partList.split('~').map(item => { const [flower, color] = item.split('_'); return { flower, color }; });
  const extraIds = extraList === 'none' ? [] : extraList.split('_');
  const [[room, fabric, bloom, uplight], [fill, fillColor], [sign, script, ink, neon, signSize]] = [setting, filling, signing].map(field => field.split('_'));
  const [words, marquee, welcome] = typed.map(open);
  const later = first ? plain : { room, fabric, fill, fillColor, bloom, uplight, sign, script, ink, neon, signSize, words, marquee, welcome };
  const lists = [[sizes, size], [drapes, drape], [frames, frame], [metals, metal], [covers, cover], [amounts, amount], [greens, green], [seats, seat], ...extraIds.map(id => [extras, id] as const),
    [rooms, later.room], [fabrics, later.fabric], [fills, later.fill], [blooms, later.bloom], [signs, later.sign], [scripts, later.script], [signSizes, later.signSize]] as const;
  if (lists.some(([list, id]) => !listed(list, id))
    || [drapeColor, accent, seatColor, carpet, later.fillColor, later.ink, ...balloon].some(id => !id || !Object.hasOwn(materials, id))
    || [later.uplight, later.neon].some(id => !id || !Object.hasOwn(lights, id))
    || (['words', 'marquee', 'welcome'] as const).some(field => { const value = later[field]; return value === undefined || tidyWords(field, value) !== value; })
    || parts.length > maxParts || parts.some(({ flower, color }) => !find(flowers, flower)?.colors.includes(color as ColorId))
    || !/^\d{1,3}$/.test(seed)) return;
  const design = {
    size, drape, drapeColor, accent, frame, metal, cover, amount, parts, green, seat, seatColor,
    extras: inOrder(extraIds as ExtraId[]), carpet, balloons: balloon, seed: +seed, ...later,
  } as Design;
  // Written back it must be the same code, so repeats, extra pieces and odd orders are refused.
  return (first ? encodeFirst : encode)(design) === code ? design : undefined;
}

/** Colors that go together. One tap recolors everything. */
export const palettes: readonly { name: string; cloth: MaterialId; accent: MaterialId; seat: MaterialId; carpet: MaterialId; balloons: [MaterialId, MaterialId]; metal: MetalId; light: LightId; flowers: readonly ColorId[] }[] = [
  { name: 'Ivory and blush', cloth: 'ivory', accent: 'blush', seat: 'ivory', carpet: 'ivory', balloons: ['blush', 'gold'], metal: 'gold', light: 'warm', flowers: ['blush', 'white', 'cream'] },
  { name: 'All white', cloth: 'white', accent: 'white', seat: 'white', carpet: 'white', balloons: ['white', 'champagne'], metal: 'gold', light: 'warm', flowers: ['white', 'cream', 'white'] },
  { name: 'Red and champagne', cloth: 'champagne', accent: 'red', seat: 'red', carpet: 'red', balloons: ['red', 'gold'], metal: 'gold', light: 'amber', flowers: ['red', 'burgundy', 'red'] },
  { name: 'Burgundy and rose', cloth: 'rose', accent: 'burgundy', seat: 'burgundy', carpet: 'burgundy', balloons: ['burgundy', 'rose'], metal: 'gold', light: 'pink', flowers: ['burgundy', 'mauve', 'blush'] },
  { name: 'Lavender and silver', cloth: 'white', accent: 'lavender', seat: 'white', carpet: 'lavender', balloons: ['lavender', 'white'], metal: 'silver', light: 'purple', flowers: ['lavender', 'purple', 'white'] },
  { name: 'Powder blue', cloth: 'white', accent: 'blue', seat: 'white', carpet: 'blue', balloons: ['blue', 'white'], metal: 'silver', light: 'blue', flowers: ['blue', 'white', 'cream'] },
  { name: 'Forest and gold', cloth: 'ivory', accent: 'green', seat: 'green', carpet: 'green', balloons: ['green', 'gold'], metal: 'gold', light: 'warm', flowers: ['white', 'cream', 'yellow'] },
  { name: 'Navy and gold', cloth: 'navy', accent: 'gold', seat: 'ivory', carpet: 'navy', balloons: ['navy', 'gold'], metal: 'gold', light: 'warm', flowers: ['white', 'blush', 'cream'] },
  { name: 'Sage and peach', cloth: 'sage', accent: 'ivory', seat: 'ivory', carpet: 'sage', balloons: ['sage', 'champagne'], metal: 'white', light: 'warm', flowers: ['peach', 'cream', 'coral'] },
  { name: 'Black and white', cloth: 'black', accent: 'white', seat: 'white', carpet: 'black', balloons: ['black', 'white'], metal: 'gold', light: 'white', flowers: ['white', 'white', 'cream'] },
];
/** The colors a flower comes in. */
const allColors = (part: Pick<Part, 'flower'>): readonly ColorId[] => flowerOf(part).colors;
/** Recolors flowers from a palette. Ones that don't come in a color get the nearest one they have in the palette. */
export const repaint = (parts: readonly Part[], tones: readonly ColorId[], colorsOf = allColors): Part[] => parts.map((part, i) => {
  const list = colorsOf(part);
  return { ...part, color: [...tones.slice(i), ...tones].find(color => list.includes(color)) ?? list[0] };
});
/** Recolors a stage and leaves everything else alone. */
export function applyPalette(design: Design, index: number, colorsOf = allColors, inks?: readonly MaterialId[]): Design {
  const { cloth, accent, seat, carpet, balloons, metal, light, flowers: tones } = palettes[index];
  const parts = repaint(design.parts, tones, colorsOf);
  // Lettering has to stand out from what is behind it.
  const pale = (id: MaterialId) => ['white', 'ivory', 'champagne', 'blush'].includes(id);
  const behind = isPanel(design) ? accent : accent === cloth ? cloth : accent;
  return readable({ ...design, drapeColor: cloth, accent, fillColor: behind, seatColor: seat, carpet, balloons: [...balloons], metal, uplight: light, neon: light, ink: pale(behind) ? metal === 'silver' ? 'black' : 'gold' : 'white', parts }, inks);
}

/** Finished stages to start from. */
type Look = Omit<Design, 'seed'>;
const look = (name: string, changes: Partial<Look> & Pick<Look, 'parts'>): { name: string; look: Look } => ({ name, look: {
  size: 'm', drape: 'pleats', drapeColor: 'white', accent: 'ivory', frame: 'ring', metal: 'gold', cover: 'corners', amount: '2', green: 'eucalyptus',
  seat: 'sofa', seatColor: 'ivory', extras: ['candles', 'floor'], carpet: 'red', balloons: ['white', 'gold'], ...plain, ...changes,
} });
export const looks = [
  look('Garden Ring', { drapeColor: 'ivory', parts: [{ flower: 'garden-rose', color: 'blush' }, { flower: 'rose', color: 'white' }, { flower: 'hydrangea', color: 'white' }] }),
  look('Red and Gold', { drapeColor: 'champagne', accent: 'red', drape: 'swags', frame: 'arch', cover: 'full', seatColor: 'red', green: 'ruscus', extras: ['candles', 'floor', 'carpet'], parts: [{ flower: 'rose', color: 'red' }, { flower: 'dahlia', color: 'burgundy' }] }),
  look('White Evening', { size: 'l', drape: 'curtains', accent: 'white', frame: 'square', cover: 'top', seat: 'table', seatColor: 'white', extras: ['candles', 'floor', 'pillars', 'bulbs'], parts: [{ flower: 'rose', color: 'white' }, { flower: 'hydrangea', color: 'white' }, { flower: 'orchid', color: 'white' }] }),
  look('Blush Panels', { drape: 'none', accent: 'blush', frame: 'panels', seat: 'chairs', seatColor: 'white', extras: ['candles', 'floor', 'pillars'], parts: [{ flower: 'peony', color: 'pink' }, { flower: 'rose', color: 'blush' }, { flower: 'ranunculus', color: 'cream' }] }),
  look('Lilac Swags', { drape: 'swags', accent: 'lavender', metal: 'silver', cover: 'top', seatColor: 'white', green: 'olive', extras: ['candles', 'floor', 'bulbs'], parts: [{ flower: 'hydrangea', color: 'lavender' }, { flower: 'rose', color: 'purple' }, { flower: 'lisianthus', color: 'white' }] }),
  look('Balloon Party', { size: 's', drapeColor: 'blush', frame: 'ring', cover: 'none', seat: 'none', extras: ['bulbs', 'balloons'], balloons: ['rose', 'gold'], parts: [{ flower: 'carnation', color: 'pink' }] }),
  look('Names on the Ring', { drape: 'none', fill: 'cover', fillColor: 'white', sign: 'vinyl', words: 'Better Together', ink: 'gold', seat: 'none', extras: ['candles', 'floor', 'cake'], parts: [{ flower: 'rose', color: 'blush' }, { flower: 'hydrangea', color: 'white' }, { flower: 'ranunculus', color: 'peach' }] }),
  look('Flower Wall', { drape: 'flowers', frame: 'none', sign: 'neon', words: 'Happily Ever After', neon: 'white', seat: 'sweetheart', seatColor: 'white', extras: ['candles', 'floor'], parts: [{ flower: 'rose', color: 'pink' }, { flower: 'peony', color: 'blush' }, { flower: 'garden-rose', color: 'pink' }] }),
  look('Henna Night', { drape: 'curtains', drapeColor: 'gold', accent: 'burgundy', fabric: 'velvet', frame: 'none', room: 'dark', seat: 'throne', seatColor: 'red', green: 'none', carpet: 'red', uplight: 'amber', extras: ['floor', 'pillars', 'carpet', 'uplights', 'lanterns', 'petals'], parts: [{ flower: 'rose', color: 'red' }, { flower: 'carnation', color: 'burgundy' }] }),
  look('Greenery and Neon', { drape: 'greenery', frame: 'none', sign: 'neon', words: 'Love', signSize: '3', neon: 'white', seat: 'sofa', seatColor: 'white', green: 'fern', extras: ['candles', 'floor', 'lanterns'], parts: [{ flower: 'rose', color: 'white' }, { flower: 'ranunculus', color: 'cream' }] }),
  look('Sheer and Starry', { drape: 'curtains', drapeColor: 'white', accent: 'white', fabric: 'sheer', frame: 'none', seat: 'table', seatColor: 'white', extras: ['candles', 'fairy', 'chandelier', 'hanging'], parts: [{ flower: 'rose', color: 'white' }, { flower: 'orchid', color: 'white' }, { flower: 'lisianthus', color: 'blush' }] }),
  look('Sweet Sixteen', { drape: 'shimmer', drapeColor: 'rose', frame: 'none', seat: 'peacock', seatColor: 'blush', marquee: '16', sign: 'neon', words: 'Sweet Sixteen', signSize: '3', neon: 'pink', balloons: ['blush', 'gold'], extras: ['balloons', 'floor', 'butterflies'], parts: [{ flower: 'peony', color: 'pink' }, { flower: 'rose', color: 'blush' }] }),
  look('First Birthday', { size: 's', drape: 'none', frame: 'wavy', accent: 'sage', cover: 'none', seat: 'none', marquee: 'ONE', sign: 'cutout', words: 'Hello Little One', script: 'serif', ink: 'white', balloons: ['sage', 'champagne'], extras: ['balloons', 'cake'], parts: [{ flower: 'ranunculus', color: 'peach' }] }),
] as const;
/** Puts extras in the order the list has them, which is the order a code needs. */
export const inOrder = (ids: readonly ExtraId[]) => extras.map(item => item.id).filter(id => ids.includes(id));
export const applyLook = (index: number, seed = 4): Design => ({ ...looks[index].look, extras: inOrder(looks[index].look.extras), seed });
export const firstDesign = applyLook(0);
