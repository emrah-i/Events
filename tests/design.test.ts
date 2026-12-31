import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { unpack, type Mesh } from '../src/designer/scene/assets';
import list from '../src/designer/scene/flowers.json';
import { compose, front, orbit, steady } from '../src/designer/scene/stage';
import { validateInquiry } from '../src/server/inquiry';
import { inquiryEmails } from '../src/server/notifications';
import { applyLook, applyPalette, canPrint, colors, covers, decode, drapes, encode, extras, fills, firstDesign, flowerOf, flowers, frames, greens, hardToRead, isTable, looks, palettes, recipe, seats, settled, signs, tidyWords, withoutWords, wordLimits, type Design } from '../src/shared/design';
import { estimate } from '../src/shared/estimate';
import { marquee } from '../src/designer/scene/letters';
import { designs } from './designs';
import { inquiry } from './fixtures';

it('gives every design a short code that reads back the same', () => {
  for (const design of designs) expect(decode(encode(design))).toEqual(design);
  expect(Math.max(...designs.map(design => encode(design).length))).toBeLessThan(420);
});

it('keeps old links working', () => {
  // A link saved when the designer first opened. Never change this line.
  expect(decode('1.m.pleats_ivory_ivory.ring_gold.corners_2.garden-rose_blush~rose_white~hydrangea_white.eucalyptus.sofa_ivory.candles_floor.red.white_gold.4')).toEqual(firstDesign);
  // And one from when lettering was added. Never change this line either.
  expect(decode('2.m.none_white_ivory.ring_gold.corners_2.rose_blush~hydrangea_white~ranunculus_peach.eucalyptus.none_ivory.candles_floor_cake.red.white_gold.4.light_smooth_any_warm.cover_white.vinyl_script_gold_warm_2.QmV0dGVyIFRvZ2V0aGVy..')).toEqual(applyLook(6));
});

it('refuses codes that aren’t a possible design', () => {
  const code = encode(firstDesign);
  const bad = ['', 'x', null, 5, code.replace('2.', '1.'), code.replace('2.', '3.'), code.replace('_ivory.candles', '_ivory.candles_'), `${code}${btoa('www.spam.example')}`, `${code}${btoa('<script>')}`, `${code}${btoa('  two  spaces ')}`, code.replace('garden-rose', 'gold-rose'), code.replace('_blush~', '_blue~'), code.replace('ring', '<b>'), code.replace('_warm.', '_toString.'), code.replace('candles_floor', 'floor_candles'), code.replace('candles', 'candles_candles'),
    code.replace('candles', 'fireworks'), code.replace('_gold.corners', '_gold_x.corners'), `${code}.1`, `${code}\n`, code.replace('.4.light', '.1000.light'), code.replace('.4.light', '.04.light'), code.replace('sofa_ivory', 'sofa_constructor'), code.replace('~hydrangea_white', '~rose_red~rose_red')];
  for (const value of bad) expect(decode(value), String(value)).toBeUndefined();
});

it('sends the design to the owner and the customer, and only from our own lists', () => {
  const result = validateInquiry(inquiry({ design: encode(applyLook(2)) }));
  if (!result.ok) throw new Error(result.message);
  for (const { text } of inquiryEmails(result.data)) {
    expect(text).toContain('Your hall’s table, dressed in white with flowers');
    expect(text).toContain(`/design?d=${encode(applyLook(2))}`);
  }
  expect(validateInquiry(inquiry({ design: 'http://spam.example' })).ok).toBe(false);
});

it('emails typed words only to the owner', () => {
  const design: Design = { ...applyLook(6), words: 'Secret Words', marquee: 'QZX', welcome: 'Read This' };
  const result = validateInquiry(inquiry({ design: encode(design), method: 'email', contact: 'guest@guest.example' }));
  if (!result.ok) throw new Error(result.message);
  const [owner, guest] = inquiryEmails(result.data);
  for (const words of ['Secret Words', 'QZX', 'Read This', encode(design)]) {
    expect(owner.text).toContain(words);
    expect(guest.text).not.toContain(words);
  }
  // The link they get opens the same stage, without the words.
  const link = /d=(\S+)/.exec(guest.text)![1];
  expect(decode(link)).toEqual(withoutWords(design));
  expect(guest.text).toContain('The wording for your signs is saved with your request.');
});

it('tidies typed words once and for all, and refuses web addresses', () => {
  const typed = ['  Ayşe   &  Çağrı  ', 'x'.repeat(200), 'visit spam.example/now', 'https://spam.example', 'www.a.bc.de', 'a.b.cc.dd.ee', '<b>Hi</b>', 'Mr. & Mrs. O\'Neil', '12.09.2027', '👰 I ❤ you ♥', 'e\u0301t\u0301', '////', ' . ', 'LOVE 16!'];
  for (const field of ['words', 'marquee', 'welcome'] as const) for (const text of typed) {
    const tidy = tidyWords(field, text);
    expect(tidyWords(field, tidy), text).toBe(tidy);
    expect([...tidy].length).toBeLessThanOrEqual(wordLimits[field]);
    expect(tidy).not.toMatch(/\p{L}\.\p{L}{2}|\/\/|[<>]/u);
    expect(decode(encode({ ...firstDesign, [field]: tidy })), text).toEqual({ ...firstDesign, [field]: tidy });
  }
  expect(tidyWords('words', 'Mr. & Mrs. O\'Neil 12.09.2027')).toBe('Mr. & Mrs. O’Neil 12.09.2027');
  expect(tidyWords('marquee', 'love <3!')).toBe('LOVE 3');
});

it('has a shape for every light-up letter, and none for nothing', () => {
  expect(marquee('', 20, 100, 0, 0)).toBeUndefined();
  for (const letter of 'ABCÇDEFGĞHIİJKLMNOÖPQRSŞTUÜVWXYZ0123456789&+♥') expect(marquee(letter, 20, 100, 0, 0)?.bulbs.length, letter).toBeGreaterThan(4);
});

it('recolors a stage with real flower colors only', () => {
  for (const design of designs.slice(0, 60)) palettes.forEach((palette, i) => {
    const next = applyPalette(design, i);
    expect(decode(encode(next)), palette.name).toEqual(next);
    expect(next.words).toBe(design.words);
    for (const part of next.parts) expect(flowerOf(part).colors).toContain(part.color);
  });
  expect(Object.keys(colors).length).toBeGreaterThan(10);
});


it('keeps printed lettering on something smooth, and warns when a color would disappear', () => {
  for (const design of designs) { const next = settled(design); expect(next.sign === 'vinyl' && !canPrint(next)).toBe(false); }
  expect(settled(applyLook(6))).toEqual(applyLook(6));
  expect(hardToRead({ ...applyLook(6), ink: 'white' })).toBe(true);
  for (let i = 0; i < looks.length; i++) expect(hardToRead(applyLook(i)), looks[i].name).toBe(false);
  // Colors that go together always leave the words readable.
  for (const design of designs) palettes.forEach((_, i) => { if (hardToRead(applyPalette(design, i))) throw new Error(`${palettes[i].name}: ${encode(design)}`); });
});

it('adds up an estimate for every design', () => {
  for (const design of designs) { const total = estimate(design); expect(total % 50).toBe(0); expect(total).toBeGreaterThan(0); }
  const { extras: _, ...rest } = firstDesign;
  expect(estimate({ ...rest, extras: [] })).toBeLessThan(estimate(firstDesign));
});

it('never says we provide the table', () => {
  for (const design of designs.filter(isTable)) expect(recipe(design).find(line => line.label === 'In front')!.value).toMatch(/^Your hall’s table/);
});


it('always builds the same stage from the same link', () => {
  expect(compose(firstDesign)).toEqual(compose(firstDesign));
  expect(compose({ ...firstDesign, seed: 5 })).not.toEqual(compose(firstDesign));
});

it('keeps the camera in the room', () => {
  for (const place of [front, { turn: 9, lift: -4, zoom: 90, x: 9, y: -9 }, { turn: -9, lift: 9, zoom: 0, x: 0, y: 0 }]) {
    const held = steady(place);
    const camera = orbit(compose(firstDesign), 1.5, { top: .1, bottom: .1, side: .05 })(held);
    expect(camera.from[1]).toBeGreaterThan(0);
    expect(camera.from[2]).toBeGreaterThan(8);
  }
  expect(steady(front)).toEqual(front);
});

it('has a model and pictures for every choice', () => {
  for (const name of Object.keys(list) as Mesh[]) {
    expect(existsSync(`public/designer/flowers/${name}.webp`), name).toBe(true);
    const { full, light } = unpack(name, gunzipSync(readFileSync(`public/designer/flowers/${name}.mesh`)));
    for (const { index, position } of [full, light]) expect(index.every(corner => corner < position.length / 3), name).toBe(true);
    expect(light.index.length / 3, name).toBeLessThan(1000);
  }
  const small = [...looks.map((_, i) => `look-${i}`), ...flowers.flatMap(({ id, colors }) => colors.map(color => `bloom-${id}-${color}`)),
    ...([['drape', drapes], ['frame', frames], ['cover', covers], ['fill', fills], ['sign', signs], ['seat', seats], ['extra', extras], ['sprig', greens]] as const).flatMap(([kind, items]) => items.filter(({ id }) => id !== 'none').map(({ id }) => `${kind}-${id}`))];
  for (const name of small) expect(existsSync(`public/designer/${name}.webp`), name).toBe(true);
});
