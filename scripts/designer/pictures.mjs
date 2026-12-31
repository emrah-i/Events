// Saves the small pictures in the designer's menus and the ones on the home page, photographed by the designer itself.
// Usage: node scripts/designer/pictures.mjs [start of a name]   (run again after changing looks, drapes, arches, seats, extras or anything on the guest tables)
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { bytes, openCamera, root } from './camera.mjs';

const wanted = process.argv[2] ?? '';
await Promise.all(['public/designer', 'public/images'].map(folder => mkdir(join(root, folder), { recursive: true })));
const { page, close } = await openCamera();
try {
  const lists = await page.evaluate(() => Object.fromEntries(['looks', 'drapes', 'frames', 'fills', 'covers', 'signs', 'seats', 'extras'].map(name => [name, Pictures[name].map(({ id }) => id)])));
  const bare = { size: 's', drape: 'none', drapeColor: 'blush', accent: 'blush', frame: 'none', cover: 'none', seat: 'none', seatColor: 'blush', extras: [], amount: '3' };
  /** Close enough to see one thing at a time: [name, look, changes, camera, evening]. */
  const near = { zoom: 1.6, y: -.32 };
  const whole = { zoom: 1.08 };
  const extraViews = {
    fairy: [{ extras: ['fairy'], drape: 'pleats', drapeColor: 'white' }, { zoom: 1.6, y: .3 }, true], uplights: [{ extras: ['uplights'], drape: 'pleats', drapeColor: 'white', uplight: 'purple' }, { zoom: 1.15 }, true],
    chandelier: [{ extras: ['chandelier'], drape: 'pleats', drapeColor: 'white' }, { zoom: 2.2, y: .5 }, true], hanging: [{ extras: ['hanging'] }, { zoom: 1.5, y: .42 }], candelabra: [{ extras: ['candelabra'], drape: 'pleats', drapeColor: 'burgundy' }, { zoom: 1.6, x: .34, y: -.12 }],
    lanterns: [{ extras: ['lanterns'] }, { zoom: 3.6, x: .66, y: -.7 }], cake: [{ extras: ['cake'] }, { zoom: 2.1, x: -.5, y: -.36 }], petals: [{ extras: ['petals', 'carpet'], carpet: 'white', parts: [{ flower: 'rose', color: 'red' }] }, { lift: .5, zoom: 1.9, y: -.5 }],
    butterflies: [{ extras: ['butterflies'], drape: 'pleats', drapeColor: 'blush' }, { zoom: 1.7, x: -.12, y: .25 }], towers: [{ extras: ['towers'] }, { zoom: 1.7, x: .3, y: -.2 }], front: [{ extras: ['front', 'riser'] }, { zoom: 1.6, y: -.38 }],
    aisle: [{ extras: ['aisle', 'carpet'], carpet: 'white' }, { lift: .35, zoom: 1.6, y: -.5 }], trees: [{ extras: ['trees'] }, { zoom: 1.5, x: .4, y: .12 }],
    bows: [{ extras: ['bows'], drape: 'pleats', drapeColor: 'white', accent: 'rose' }, { zoom: 2.4, x: .26, y: .3 }], poufs: [{ extras: ['poufs'], seat: 'none' }, { zoom: 1.5, y: -.4 }],
    candles: [{ extras: ['candles'], seat: 'none' }, { zoom: 4, x: .50, y: -.62 }], floor: [{ extras: ['floor'] }, { zoom: 3, x: .52, y: -.6 }], pillars: [{ extras: ['pillars'] }, { zoom: 2.4, x: .56, y: -.42 }],
    bulbs: [{ extras: ['bulbs'], drape: 'pleats', drapeColor: 'white' }, { zoom: 2, x: 0, y: .5 }, true], balloons: [{ extras: ['balloons'], balloons: ['rose', 'gold'] }, { zoom: 1.5, x: .3, y: .1 }],
    carpet: [{ extras: ['carpet'], seat: 'chairs', seatColor: 'white' }, { lift: .5, zoom: 1.4, y: -.28 }], riser: [{ extras: ['riser'], seat: 'chairs', seatColor: 'white' }, { lift: .4, turn: .5, zoom: 1.4, y: -.28 }],
  };
  const jobs = [
    ...lists.looks.map((_, i) => [`look-${i}`, i, { size: 's' }, {}]),
    ...lists.drapes.filter(id => id !== 'none').map(id => [`drape-${id}`, 0, { ...bare, drape: id, drapeColor: 'white' }, whole]),
    ...lists.frames.filter(id => id !== 'none').map(id => [`frame-${id}`, 0, { ...bare, frame: id, metal: 'gold' }, whole]),
    ...lists.fills.map(id => [`fill-${id}`, 0, { ...bare, frame: 'arch', fill: id, fillColor: 'rose', fabric: 'smooth' }, whole]),
    ...lists.signs.filter(id => id !== 'none').map(id => [`sign-${id}`, 0, { ...bare, frame: 'arch', fill: id === 'acrylic' ? 'open' : 'cover', fillColor: id === 'vinyl' ? 'white' : id === 'neon' ? 'burgundy' : 'sage', sign: id, words: 'Love', signSize: '3', ink: id === 'vinyl' ? 'gold' : id === 'acrylic' ? 'black' : 'white', neon: 'pink' }, { zoom: 1.9, y: .12 }]),
    ...lists.covers.filter(id => id !== 'none').map(id => [`cover-${id}`, 0, { ...bare, frame: 'ring', cover: id }, { zoom: 1.08 }]),
    ...lists.seats.filter(id => id !== 'none').map(id => [`seat-${id}`, 0, { ...bare, seat: id }, id === 'table' ? { zoom: 1.35, y: -.3 } : id === 'sweetheart' ? { zoom: 1.75, y: -.38 } : id === 'throne' ? { zoom: 1.4, y: -.2 } : near]),
    ...lists.extras.map(id => [`extra-${id}`, 0, { ...bare, ...extraViews[id][0] }, extraViews[id][1], extraViews[id][2]]),
  ].filter(([name]) => name.startsWith(wanted));
  for (const [name, look, changes, place, evening = false] of jobs) {
    const { picture } = await page.evaluate(([look, changes, place, evening]) => Pictures.shoot({ ...Pictures.applyLook(look), ...changes }, evening, 320, 240, place, .8), [look, changes, place, evening]);
    await writeFile(join(root, `public/designer/${name}.webp`), bytes(picture));
  }
  // Guest tables. Small things are photographed close up: [name, look, changes, camera].
  const kinds = await page.evaluate(() => Object.fromEntries(['tableLooks', 'linens', 'layers', 'centers', 'chargers', 'napkins', 'chairs', 'touches'].map(name => [name, Pictures[name].map(({ id }) => id)])));
  const empty = { cloth: 'white', layer: 'none', layerColor: 'rose', center: 'none', charger: 'none', napkin: 'none', napkinColor: 'rose', chairs: 'plain', sash: 'rose', touches: [], amount: '2' };
  const place = { zoom: 4, x: .14, y: -.05, lift: .5 };
  const middle = { zoom: 2.7, y: .24, lift: .2 };
  const touchViews = {
    votives: [{ center: 'low' }, { zoom: 3.4, y: .14, lift: .4 }], tapers: [{ center: 'garland' }, middle], petals: [{ center: 'low', parts: [{ flower: 'rose', color: 'red' }] }, { zoom: 2.9, y: .16, lift: .55 }], number: [{ center: 'low' }, { zoom: 4, y: .16, lift: .16 }],
    menus: [{ napkin: 'flat', charger: 'gold' }, { ...place, x: .05, lift: .6 }], favors: [{ napkin: 'flat' }, { ...place, zoom: 3.6, x: .1, y: .02 }], lights: [{ center: 'low' }, { zoom: 2.9, y: .16, lift: .45 }, true],
  };
  const tableJobs = [
    ...kinds.tableLooks.map((_, i) => [`table-${i}`, i, {}, { zoom: 1.08 }]),
    ...kinds.linens.map(id => [`linen-${id}`, 0, { ...empty, cloth: 'champagne', linen: id }, { zoom: 2.3, x: .1, y: -.24 }]),
    ...kinds.layers.filter(id => id !== 'none').map(id => [`layer-${id}`, 0, { ...empty, layer: id }, { zoom: 1.5, turn: id === 'runner' ? .7 : 0 }]),
    ...kinds.centers.filter(id => id !== 'none').map(id => [`center-${id}`, 0, { ...empty, center: id }, ['tall', 'vase'].includes(id) ? { zoom: 1.9, y: .34, lift: .12 } : id === 'candelabra' ? { zoom: 2.1, y: .32, lift: .14 } : middle]),
    ...kinds.chargers.filter(id => id !== 'none').map(id => [`charger-${id}`, 0, { ...empty, cloth: 'sage', charger: id }, place]),
    ...kinds.napkins.filter(id => id !== 'none').map(id => [`napkin-${id}`, 0, { ...empty, napkin: id }, { ...place, lift: id === 'fan' ? .3 : .5 }]),
    ...kinds.chairs.map(id => [`chairs-${id}`, 3, { ...empty, chairs: id }, { zoom: 2.4, x: -.42, y: -.16, turn: .12 }]),
    ...kinds.touches.map(id => [`touch-${id}`, 0, { ...empty, ...touchViews[id][0], touches: [id] }, touchViews[id][1], touchViews[id][2]]),
  ].filter(([name]) => name.startsWith(wanted));
  for (const [name, look, changes, view, evening = false] of tableJobs) {
    const { picture } = await page.evaluate(([look, changes, view, evening]) => Pictures.shoot({ ...Pictures.applyTableLook(look), ...changes }, evening, 320, 240, view, .8), [look, changes, view, evening]);
    await writeFile(join(root, `public/designer/${name}.webp`), bytes(picture));
  }
  let count = jobs.length + tableJobs.length;
  if ('stage-design'.startsWith(wanted)) for (const [name, evening] of [['stage-design', false], ['stage-design-evening', true]]) for (const [end, width] of [['', 1500], ['-800', 800]]) {
    const { picture } = await page.evaluate(([evening, width]) => Pictures.shoot(Pictures.firstDesign, evening, width, width * 2 / 3), [evening, width]);
    await writeFile(join(root, `public/images/${name}${end}.webp`), bytes(picture));
    count++;
  }
  console.log(`${count} pictures saved`);
} finally { await close(); }
