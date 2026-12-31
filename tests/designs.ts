import { amounts, applyLook, covers, drapes, extras, fabrics, fills, frames, greens, looks, rooms, scripts, seats, signs, sizes, type Design } from '../src/shared/design';

const everything = extras.map(item => item.id);
/** Every look in every size, and every choice at least once with everything switched on. */
export const designs: Design[] = [
  ...looks.flatMap((_, look) => sizes.map(({ id }) => ({ ...applyLook(look), size: id }))),
  ...frames.flatMap((frame, j) => covers.map((cover, i): Design => ({
    ...applyLook(2), size: sizes[(i + j) % 4].id, frame: frame.id, cover: cover.id, drape: drapes[(i + j) % 7].id, seat: seats[(i + j * 3) % 8].id, amount: amounts[i % 3].id, green: greens[i].id, extras: everything,
    room: rooms[i % 3].id, fabric: fabrics[(i + j) % 3].id, fill: fills[(i + j) % 6].id, sign: signs[(i + j) % 5].id, script: scripts[i % 3].id, words: 'Ayşe & Çağrı', marquee: 'LOVE', welcome: 'Hoş Geldiniz',
  }))),
];
