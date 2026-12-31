// Opens the designer's own renderer in a browser, for scripts that need pictures from it.
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { build } from 'vite';

export const root = resolve(import.meta.dirname, '../..');
export async function openCamera() {
  const result = await build({
    root, configFile: false, logLevel: 'error', publicDir: false,
    build: { write: false, minify: false, assetsInlineLimit: 1e6, rollupOptions: { input: join(import.meta.dirname, 'pictures.ts'), output: { format: 'iife', name: 'Pictures' }, preserveEntrySignatures: 'strict' } },
  });
  const browser = await chromium.launch({ args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
  const page = await browser.newPage();
  page.on('pageerror', error => { console.error(error); });
  await page.route('http://designer.test/**', async route => {
    const { pathname } = new URL(route.request().url());
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html>' });
    return route.fulfill({ contentType: pathname.endsWith('.webp') ? 'image/webp' : 'application/octet-stream', body: await readFile(join(root, 'public', pathname)) });
  });
  await page.goto('http://designer.test/');
  await page.addScriptTag({ content: result.output[0].code });
  return { page, close: () => browser.close() };
}
export const bytes = picture => Buffer.from(picture.split(',')[1], 'base64');
