/** Photographs stages and tables for pictures.mjs, which opens this in a browser. */
import type { Orbit } from '../../src/designer/scene/stage';
import body from '../../src/fonts/body-latin.woff2?url';
import display from '../../src/fonts/display-latin.woff2?url';
import { homeOf, prepare, Studio, type Subject } from '../../src/designer/scene/studio';

// The page itself loads these for the site. Here they have to be asked for.
for (const [name, file, weight] of [['Gloock', display, '400'], ['Instrument Sans', body, '400 700']]) document.fonts.add(new FontFace(name, `url(${file})`, { weight }));

let studio: Studio | undefined;
let canvas: HTMLCanvasElement;
export async function shoot(subject: Subject, evening: boolean, width: number, height: number, place: Partial<Orbit> = {}, quality = .82) {
  canvas ??= document.createElement('canvas');
  studio ??= new Studio(canvas);
  const start = performance.now();
  const ready = await prepare(subject, evening);
  const built = performance.now();
  studio.photograph(ready, width, height, { top: .03, bottom: .04, side: .03 }, { ...homeOf(subject), ...place });
  studio.engine.settle();
  return { picture: canvas.toDataURL('image/webp', quality), flowers: ready.stage.flowers, build: Math.round(built - start), draw: Math.round(performance.now() - built) };
}
export * from '../../src/shared/design';
export { applyTableLook, centers, chairs, chargers, layers, linens, napkins, shapes, tableLooks, touches } from '../../src/shared/table';
