// Copies the flowers from the SE Floral website and thins them out, since a stage holds hundreds and a bouquet only dozens.
// Usage: node scripts/designer/flowers.mjs "../../SE Floral/Website"
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';

const from = resolve(process.argv[2] ?? '../../SE Floral/Website');
const { MeshoptEncoder: encoder, MeshoptSimplifier: simplifier } = createRequire(join(from, 'package.json'))('meshoptimizer');
await Promise.all([encoder.ready, simplifier.ready]);
const root = resolve(import.meta.dirname, '../..');
const read = async name => JSON.parse(await readFile(join(from, 'src/designer/scene', name), 'utf8'));
const [all, scans] = [await read('flowers.json'), await read('scans.json')];
const names = ['rose', 'bud', 'garden', 'peony', 'peonyb', 'hydrangea', 'lily', 'orchid', 'ranunculus', 'lisianthus', 'carnation', 'dahlia', 'eucalyptus', 'ruscus', 'olive', 'fern', 'babys-breath'];
const small = 700;

const folder = join(root, 'public/designer/flowers');
await mkdir(folder, { recursive: true });
const list = {};
for (const name of names) {
  const [count, faces, lightFaces, reach, middle] = all[name];
  const bytes = gunzipSync(await readFile(join(from, 'public/designer/flowers', `${name}.mesh`)));
  // Every run of numbers is stored as small steps, low bytes first. See src/designer/scene/assets.ts.
  let at = 0;
  const words = length => {
    const out = new Uint16Array(length);
    for (let i = 0, last = 0; i < length; i++) {
      const packed = bytes[at + i] | bytes[at + length + i] << 8;
      out[i] = last = last + (packed >> 1 ^ -(packed & 1)) & 0xffff;
    }
    at += length * 2;
    return out;
  };
  const places = Array.from({ length: 5 }, () => words(count));
  const facing = [0, 1].map(() => { const out = new Uint8Array(count); for (let i = 0, last = 0; i < count; i++) out[i] = last = last + bytes[at + i] & 255; at += count; return out; });
  words(faces * 3);
  const full = Uint32Array.from(words(lightFaces * 3));
  const position = Float32Array.from({ length: count * 3 }, (_, i) => (places[i % 3][Math.floor(i / 3)] << 16 >> 16) / 32000 * reach);
  let light = full;
  // Loose petals and leaves would vanish one by one, so what is left may also be merged and trimmed.
  if (lightFaces > small) for (const flags of [[], ['Permissive'], ['Permissive', 'Prune']]) {
    [light] = simplifier.simplify(full, position, 3, small * 3, .12, flags);
    if (light.length / 3 < small * 1.35) break;
  }
  const both = new Uint32Array([...full, ...light]);
  const [map, kept] = encoder.reorderMesh(both, true, true);
  const move = values => { const out = new values.constructor(kept); values.forEach((value, i) => { if (map[i] !== 0xffffffff) out[map[i]] = value; }); return out; };
  const out = [];
  const pack = values => {
    const [low, high] = [[], []];
    let last = 0;
    for (const value of values) {
      const step = value - last & 0xffff;
      last = value;
      const packed = (step << 1 ^ (step & 0x8000 ? 0x1ffff : 0)) & 0xffff;
      low.push(packed & 255); high.push(packed >> 8);
    }
    out.push(...low, ...high);
  };
  places.map(move).forEach(pack);
  for (const run of facing.map(move)) { let last = 0; for (const value of run) { out.push(value - last & 255); last = value; } }
  // Reordering sorts the triangles, so the two lists are renumbered from the originals.
  const renumber = index => Uint32Array.from(index, i => map[i]);
  pack(renumber(full)); pack(renumber(light));
  await writeFile(join(folder, `${name}.mesh`), gzipSync(Buffer.from(out), { level: 9 }));
  await copyFile(join(from, 'public/designer/flowers', `${name}.webp`), join(folder, `${name}.webp`));
  list[name] = [kept, full.length / 3, light.length / 3, reach, middle];
  console.log(name, list[name].join(' '));
}
// The small pictures of single flowers and sprigs. Colors this menu doesn't offer are left behind.
const { flowers, greens } = await (async () => {
  const { build } = await import('vite');
  const made = await build({ root, configFile: false, logLevel: 'error', build: { write: false, lib: { entry: join(root, 'src/shared/design.ts'), formats: ['es'] } } });
  return import(`data:text/javascript;base64,${Buffer.from(made[0].output[0].code).toString('base64')}`);
})();
const pictures = [...flowers.flatMap(({ id, colors }) => colors.map(color => `bloom-${id}-${color}.webp`)), ...greens.filter(({ id }) => id !== 'none').map(({ id }) => `sprig-${id}.webp`)];
await Promise.all(pictures.map(name => copyFile(join(from, 'public/designer', name), join(root, 'public/designer', name))));
const save = (name, value) => writeFile(join(root, 'src/designer/scene', name), `{\n${Object.entries(value).map(([id, item]) => `  "${id}": ${JSON.stringify(item)}`).join(',\n')}\n}\n`);
await save('flowers.json', list);
await save('scans.json', Object.fromEntries(Object.entries(scans).filter(([id]) => names.includes(id)).map(([id, { title, by, id: model }]) => [id, { title, by, id: model }])));
