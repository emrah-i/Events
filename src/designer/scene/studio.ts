/** One drawing studio per page: keeps the flowers on the graphics card and photographs one stage at a time. */
import { site } from '../../shared/content';
import { logo, mira, words } from '../../shared/logo';
import type { Design } from '../../shared/design';
import type { Table } from '../../shared/table';
import { print } from './print';
import { colorRows, load, type Loaded, type Mesh } from './assets';
import { Engine, heldPasses, passes, type Camera, type Shape } from './engine';
import { wrinkles } from './noise';
import { compose, front, meshesFor, orbit, type Orbit, type Piece, type Stage } from './stage';
import { above, setTable } from './table';

/** The share of the picture kept free at each edge. */
export type Room = { top: number; bottom: number; side: number };
export type Ready = { stage: Stage; meshes: Map<Mesh, Loaded>; /** Words drawn for each piece that carries some. */ words: Map<Piece, HTMLCanvasElement> };
export type Shot = { /** Points the camera from anywhere. */ from: (place: Orbit) => Camera };

/** What a picture can be of. */
export type Subject = Design | Table;
export const isTable = (subject: Subject): subject is Table => 'cloth' in subject;
/** Where the camera starts. */
export const homeOf = (subject: Subject) => isTable(subject) ? above : front;

/** Builds a stage or a table, and fetches every flower it needs. */
export async function prepare(subject: Subject, evening: boolean): Promise<Ready> {
  const stage = isTable(subject) ? setTable(subject, evening) : compose(subject, evening);
  const names = meshesFor(stage.pieces);
  const written = stage.pieces.filter(piece => piece.print);
  const [loaded, words] = await Promise.all([Promise.all(names.map(load)), Promise.all(written.map(piece => print(piece.print!)))]);
  return { stage, meshes: new Map(names.map((name, i) => [name, loaded[i]])), words: new Map(written.map((piece, i) => [piece, words[i]])) };
}

export class Studio {
  readonly engine: Engine;
  private pictures = new Map<Mesh, WebGLTexture>();
  private shapes = new Set<Shape>();
  private written: WebGLTexture[] = [];
  /** Old phones and computers without a graphics card use fewer lights. */
  private limit = passes;
  private timed = false;
  constructor(canvas: HTMLCanvasElement | OffscreenCanvas) {
    this.engine = new Engine(canvas);
    this.engine.setRamps(colorRows());
    this.engine.setNoise(wrinkles(), 256);
  }
  /** Sets everything out. Call `expose` until it returns false, then `develop`. */
  arrange({ stage, meshes, words }: Ready, width: number, height: number, room: Room, place: Orbit = stage.home ?? front): Shot {
    for (const picture of this.written.splice(0)) this.engine.gl.deleteTexture(picture);
    const models = stage.pieces.map(piece => {
      const { shape, copies } = piece;
      let { surface } = piece;
      const text = words.get(piece);
      if (text) { const image = this.engine.image(text); this.written.push(image); surface = { ...surface, image }; }
      const numbers = copies instanceof Float32Array ? copies : new Float32Array(copies);
      if (typeof shape !== 'string') return { shape, surface, copies: numbers };
      const { full, light, picture } = meshes.get(shape)!;
      if (!this.pictures.has(shape)) this.pictures.set(shape, this.engine.image(picture));
      const chosen = stage.light ? light : full;
      this.shapes.add(chosen);
      return { shape: chosen, surface: { ...surface, image: this.pictures.get(shape) }, copies: numbers };
    });
    const from = orbit(stage, width / height, room);
    const { center, reach, mood, points } = stage;
    this.engine.show({ models, camera: from(place), center, reach, mood, points }, width, height, shape => this.shapes.has(shape));
    return { from };
  }
  /** Takes the same stage from another place, without setting it out again. */
  walk(shot: Shot, place: Orbit, width: number, height: number) { this.engine.restart(shot.from(place), width, height); }
  /** A quick picture for while it moves. Every frame uses the same lights and the same stored shadows, so they hold still. */
  glance() {
    for (let i = 0; i < heldPasses; i++) this.engine.step(true);
    this.develop();
  }
  /** Lets in a little more light. Returns false once the picture is finished. */
  expose() {
    const more = this.engine.step();
    if (!this.timed && this.engine.done === 2) {
      // The first pass includes setting up, so time the second.
      this.engine.settle();
      const start = performance.now();
      this.engine.step();
      this.engine.settle();
      this.timed = true;
      if (performance.now() - start > 90) this.limit = 9;
    }
    return more && this.engine.done < this.limit;
  }
  /** How much of the light is in, from 0 to 1. */
  get progress() { return this.engine.done / this.limit; }
  develop() { this.engine.develop(.66); }
  /** Takes the whole picture at once. */
  photograph(ready: Ready, width: number, height: number, room: Room, place?: Orbit) {
    this.arrange(ready, width, height, room, place);
    while (this.expose());
    this.develop();
  }
}

export const disclaimer = (thing: 'stage' | 'table') => `This is a computer render, not a photo. Your real ${thing} will look a little different.`;

/** Written across every picture, so whoever gets it knows where it came from. */
export const address = new URL(site.url || 'https://eventsbymira.com').host;

/** Draws the whole logo in one color, with its top left corner at `x`, `y`. */
function drawLogo(paint: CanvasRenderingContext2D, x: number, y: number, wide: number) {
  paint.save();
  paint.translate(x, y);
  paint.scale(wide / logo.width, wide / logo.width);
  paint.fill(new Path2D(words));
  paint.fill(new Path2D(mira));
  paint.restore();
}

/** The logo and address, light with a dark edge, so they show on white cloth and in the dark. */
function stamp(paint: CanvasRenderingContext2D, x: number, y: number, wide: number) {
  const layer = document.createElement('canvas');
  [layer.width, layer.height] = [paint.canvas.width, paint.canvas.height];
  const ink = layer.getContext('2d')!;
  ink.fillStyle = '#ffffff';
  drawLogo(ink, x - wide * .32, y - wide * .14, wide * .64);
  ink.textAlign = 'center';
  ink.font = `600 ${wide * .07}px "Instrument Sans", system-ui, sans-serif`;
  ink.fillText(address, x, y + wide * .2);
  paint.save();
  paint.globalAlpha = .72;
  paint.shadowBlur = 12;
  paint.shadowColor = 'rgb(20 30 26 / .8)';
  paint.drawImage(layer, 0, 0);
  paint.restore();
}

/** Saves the stage or table in both lights, one above the other, with the note that it’s a render. */
export async function savePicture(subject: Subject) {
  const thing = isTable(subject) ? 'table' : 'stage';
  const canvas = document.createElement('canvas');
  await document.fonts.load('600 40px "Instrument Sans"');
  const studio = new Studio(canvas);
  const sheet = document.createElement('canvas');
  [sheet.width, sheet.height] = [1600, 2110];
  const paint = sheet.getContext('2d')!;
  try {
    for (const evening of [false, true]) {
      studio.photograph(await prepare(subject, evening), 1600, 1000, { top: .05, bottom: .06, side: .04 });
      paint.drawImage(canvas, 0, evening ? 1000 : 0);
      stamp(paint, 800, evening ? 1730 : 730, 560);
    }
  } finally { studio.engine.dispose(); }
  paint.fillStyle = '#1d2f29';
  paint.fillRect(0, 2000, 1600, 110);
  paint.fillStyle = '#ffffff';
  paint.textBaseline = 'middle';
  drawLogo(paint, 40, 2016, 210);
  paint.font = '24px "Instrument Sans", system-ui, sans-serif';
  paint.textAlign = 'right';
  paint.fillText(disclaimer(thing), 1560, 2056);
  const file = await new Promise<Blob | null>(done => sheet.toBlob(done, 'image/jpeg', .9));
  if (!file) throw new Error('No picture');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = `my-${thing}.jpg`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
