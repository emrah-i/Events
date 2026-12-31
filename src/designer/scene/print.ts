/** Draws the customer’s words, to be printed, cut out or lit up. White is ink. */
import type { ScriptId } from '../../shared/design';
import { lineHeight, rowsOf, sheet } from './signs';
import latinExtra from '../fonts/script-latin-ext.woff2?url';
import latin from '../fonts/script-latin.woff2?url';

export type Print = { text: string; script: ScriptId; /** Size in inches. */ wide: number; high: number; lines: number; /** Thicker strokes, so thin ones don’t break. */ bold?: number; /** Spread out into a glow, as a share of the letters’ height. */ blur?: number };

const styles: Record<ScriptId, { name: string; weight?: number }> = {
  script: { name: 'Stage Script' }, serif: { name: 'Gloock' }, modern: { name: 'Instrument Sans', weight: 600 },
};
let ready: Promise<unknown> | undefined;
async function fonts(text: string) {
  ready ??= Promise.all(([[latin, 'U+0000-00FF, U+0131, U+0152-0153, U+2000-206F'], [latinExtra, 'U+0100-0130, U+0132-0151, U+0154-02BA, U+1E00-1EFF']] as const).map(async ([file, unicodeRange]) => {
    document.fonts.add(new FontFace('Stage Script', `url(${file})`, { unicodeRange }));
  }));
  await ready;
  // Only the parts of a font these words need are fetched.
  await Promise.all(Object.values(styles).map(({ name, weight = 400 }) => document.fonts.load(`${weight} 40px "${name}"`, text)));
}

export async function print({ text, script, wide, high, lines, bold = 0, blur = 0 }: Print) {
  await fonts(text);
  const scale = Math.min(60, 1500 / wide);
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(wide * scale), Math.round(high * scale)];
  const paint = canvas.getContext('2d')!;
  paint.fillStyle = '#000';
  paint.fillRect(0, 0, canvas.width, canvas.height);
  const { name, weight = 400 } = styles[script];
  const tall = lineHeight[script];
  const size = (px: number) => { paint.font = `${weight} ${px}px "${name}", "Instrument Sans", sans-serif`; };
  // Try every number of lines, and keep the one that lets the words be biggest. A glow is drawn on a bigger sheet, so the letters stay the same size.
  const room = blur ? 1 / 1.5 : 1;
  let best = { px: 0, rows: [text] };
  for (let count = 1; count <= Math.min(lines, text.split(/\s+/).length); count++) {
    size(100);
    const rows = rowsOf(text, count, row => paint.measureText(row).width);
    const px = Math.min(canvas.width * room * sheet.wide / Math.max(...rows.map(row => paint.measureText(row).width)) * 100, canvas.height * room * sheet.high / (rows.length * tall));
    if (px > best.px) best = { px, rows };
  }
  size(best.px);
  paint.fillStyle = paint.strokeStyle = '#fff';
  paint.textAlign = 'center';
  paint.textBaseline = 'middle';
  paint.lineJoin = 'round';
  paint.lineWidth = best.px * bold;
  // Every browser can blur a shadow, so for a glow the letters stay out of sight and only their shadow lands on the sheet.
  const aside = blur ? canvas.width * 2 : 0;
  paint.shadowColor = blur ? '#fff' : 'transparent';
  paint.shadowOffsetX = aside;
  const passes = blur ? [blur, blur * .35] : [0];
  for (const spread of passes) {
    paint.shadowBlur = spread * best.px;
    paint.globalAlpha = blur ? .8 : 1;
    best.rows.forEach((row, i) => {
      const y = canvas.height / 2 + (i - (best.rows.length - 1) / 2) * best.px * tall;
      const x = canvas.width / 2 - aside;
      paint.fillText(row, x, y);
      if (bold) paint.strokeText(row, x, y);
    });
  }
  return canvas;
}
