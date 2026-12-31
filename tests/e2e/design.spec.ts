import { expect, test, type Page } from '@playwright/test';
import { futureDate } from '../fixtures';

/** Waits for the finished picture. Slower machines get more time. */
const drawn = (page: Page) => expect(page.locator('.d-picture[data-ready]')).toBeVisible({ timeout: 20_000 });
const picture = (page: Page) => page.getByRole('img', { name: /^Your (?:stage|guest table)/ });
const step = (page: Page, name: string) => page.getByRole('navigation', { name: 'Steps' }).getByRole('button', { name }).click();

async function open(page: Page, path = '/design') {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(error.message));
  // Some test browsers draw without a graphics card and say so. That isn’t the page’s doing.
  page.on('console', message => { if (['error', 'warning'].includes(message.type()) && !/GPU stall|GL Driver|software WebGL|swiftshader/i.test(message.text())) problems.push(message.text()); });
  await page.goto(path);
  await drawn(page);
  return problems;
}
/** The picture as a small grid of brightness. */
async function paint(page: Page) {
  await drawn(page);
  return page.evaluate(() => {
    const small = document.createElement('canvas');
    small.width = small.height = 24;
    const paint = small.getContext('2d')!;
    paint.drawImage(document.querySelector<HTMLCanvasElement>('.d-picture')!, 0, 0, 24, 24);
    const { data } = paint.getImageData(0, 0, 24, 24);
    return Array.from({ length: 576 }, (_, i) => (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3);
  });
}
const mean = (grid: number[]) => grid.reduce((sum, value) => sum + value, 0) / grid.length;
const apart = (a: number[], b: number[]) => mean(a.map((value, i) => Math.abs(value - b[i])));

test('opens from the home page, which doesn’t download it', async ({ page }) => {
  const files: string[] = [];
  page.on('request', request => files.push(request.url()));
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Design Your Stage', exact: true });
  await link.scrollIntoViewIfNeeded();
  expect(files.filter(url => /designer/i.test(url))).toEqual([]);
  await link.click();
  await expect(page).toHaveURL(/\/design$/);
  await drawn(page);
});

test('draws a stage and fits every screen width in every step', async ({ page }) => {
  const problems = await open(page);
  const grid = await paint(page);
  expect(apart(grid, grid.map(() => mean(grid)))).toBeGreaterThan(8);
  await expect(page.getByText('This is a computer render, not a photo.').first()).toBeVisible();
  for (const name of ['Start', 'Backdrop', 'Flowers', 'Words', 'Extras', 'Request']) {
    await step(page, name);
    for (const width of [320, 390, 620, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${name} at ${width}px`).toBe(0);
    }
  }
  expect(problems).toEqual([]);
});

test('dims the stage and the page at the same moment', async ({ page }) => {
  const problems = await open(page);
  const before = await paint(page);
  // Notes how bright the stage is at the moment the page changes.
  await page.evaluate(() => new MutationObserver(() => requestAnimationFrame(() => {
    const small = document.createElement('canvas');
    small.width = small.height = 1;
    const paint = small.getContext('2d')!;
    paint.drawImage(document.querySelector<HTMLCanvasElement>('.d-picture')!, 0, 0, 1, 1);
    document.body.dataset.seen ??= String(paint.getImageData(0, 0, 1, 1).data[0]);
  })).observe(document.documentElement, { attributeFilter: ['data-lights'] }));
  await page.getByRole('button', { name: 'Dim the Lights' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-lights', 'low', { timeout: 20_000 });
  const dark = await paint(page);
  expect(mean(dark)).toBeLessThan(mean(before) * .75);
  expect(Number(await page.locator('body').getAttribute('data-seen'))).toBeLessThan(mean(before) * .85);
  await page.getByRole('button', { name: 'Lights Up' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-lights', { timeout: 20_000 });
  expect(apart(await paint(page), before)).toBeLessThan(1);
  expect(problems).toEqual([]);
});

test('every choice changes the picture, the link keeps it, and undo goes back', async ({ page }) => {
  const problems = await open(page);
  let last = await paint(page);
  const changes = async (what: string) => { await expect.poll(async () => apart(await paint(page), last), what).toBeGreaterThan(.4); last = await paint(page); };
  await page.getByRole('button', { name: 'Red and Gold' }).click();
  await changes('look');
  await step(page, 'Backdrop');
  await page.getByRole('radio', { name: 'Arched panels' }).check();
  await changes('arch');
  await step(page, 'Extras');
  await page.getByRole('radio', { name: 'Head table' }).check();
  await changes('table');
  await expect(page.getByText('Your hall provides the table')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Balloons' }).check();
  await changes('balloons');
  await expect(picture(page)).toHaveAccessibleName(/Arched panels in red.*Your hall’s table, dressed in red.*white and gold balloons/);
  await page.reload();
  await expect(picture(page)).toHaveAccessibleName(/white and gold balloons/);
  await step(page, 'Flowers');
  await page.getByRole('radio', { name: 'Peony' }).check();
  await expect(page).toHaveURL(/peony_/);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page).not.toHaveURL(/peony_/);
  expect(problems).toEqual([]);
});

test('puts a cover and a customer’s own words on the ring', async ({ page }) => {
  const problems = await open(page);
  let last = await paint(page);
  const changes = async (what: string) => { await expect.poll(async () => apart(await paint(page), last), what).toBeGreaterThan(.12); last = await paint(page); };
  await step(page, 'Words');
  // Printed lettering needs something to print on, so the ring gets its cover.
  await page.getByRole('radio', { name: 'Printed lettering' }).check();
  await changes('cover');
  const words = page.getByLabel('What should it say?');
  await expect(words).toHaveValue('Better Together');
  await words.fill('Ayşe & Çağrı ');
  await changes('words');
  // The space at the end is left alone while someone is typing.
  await expect(words).toHaveValue('Ayşe & Çağrı ');
  await page.getByLabel('Big light-up letters').fill('love');
  await changes('letters');
  await expect(picture(page)).toHaveAccessibleName(/Fitted cover in white.*Printed lettering/);
  await step(page, 'Request');
  await expect(page.getByText('“Ayşe & Çağrı”')).toBeVisible();
  await expect(page.getByText('“LOVE”')).toBeVisible();
  await page.reload();
  await drawn(page);
  await step(page, 'Words');
  await expect(page.getByLabel('What should it say?')).toHaveValue('Ayşe & Çağrı');
  expect(problems).toEqual([]);
});

test('adds half arches, a stepped arch, aisle flowers and trees, and says when words can’t fit inside', async ({ page }) => {
  const problems = await open(page);
  let last = await paint(page);
  const changes = async (what: string) => { await expect.poll(async () => apart(await paint(page), last), what).toBeGreaterThan(.12); last = await paint(page); };
  await step(page, 'Backdrop');
  await page.getByRole('radio', { name: 'Half arches' }).check();
  await changes('half arches');
  await page.getByRole('radio', { name: 'Stepped arch' }).check();
  await changes('stepped arch');
  await step(page, 'Extras');
  await page.getByRole('checkbox', { name: 'Flower trees' }).check();
  await changes('trees');
  await page.getByRole('checkbox', { name: 'Aisle flowers' }).check();
  await changes('aisle');
  await expect(picture(page)).toHaveAccessibleName(/Stepped arch.*aisle flowers.*flower trees/i);
  await step(page, 'Words');
  await page.getByRole('radio', { name: 'Printed lettering' }).check();
  await expect(page).toHaveURL(/\.vinyl_/);
  await drawn(page);
  last = await paint(page);
  const hangs = page.getByText('so they hang above it');
  await expect(hangs).toHaveCount(0);
  // A small stage with a tall chair has no room left inside.
  await step(page, 'Extras');
  await page.getByRole('radio', { name: 'Peacock chair' }).check();
  await changes('chair');
  await step(page, 'Start');
  await page.getByRole('radio', { name: /^Small/ }).check();
  await changes('size');
  await step(page, 'Words');
  await expect(hangs).toBeVisible();
  expect(problems).toEqual([]);
});

test('shows the watermark in front of the stage and in the saved picture', async ({ page }) => {
  await open(page);
  const mark = page.locator('.d-mark');
  await expect(mark.locator('.logo')).toBeVisible();
  await expect(mark.locator('span')).toHaveText('eventsbymira.com');
  // It sits over the picture, and dragging still goes through it.
  const over = await mark.evaluate(element => { const { left, top, width, height } = element.getBoundingClientRect(); return document.elementFromPoint(left + width / 2, top + height / 2)?.className; });
  expect(over).toBe('d-picture');
  await step(page, 'Request');
  const saved = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save Picture' }).click();
  expect((await saved).suggestedFilename()).toMatch(/\.(?:webp|jpe?g|png)$/);
});

test('keeps stages on the device and opens them again', async ({ page }) => {
  const problems = await open(page);
  await page.getByRole('button', { name: 'Keep', exact: true }).click();
  await page.getByRole('button', { name: 'Red and Gold' }).click();
  await expect(page).toHaveURL(/swags_champagne_red/);
  await page.reload();
  await drawn(page);
  await page.getByRole('button', { name: 'Open kept stage 1' }).click();
  await expect(page).toHaveURL(/pleats_ivory/);
  await page.getByRole('button', { name: 'Remove kept stage 1' }).click();
  await expect(page.getByRole('button', { name: 'Open kept stage 1' })).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('turns, zooms and comes back', async ({ page }) => {
  await open(page);
  const start = await paint(page);
  const box = (await picture(page).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 90, y, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => apart(await paint(page), start)).toBeGreaterThan(1);
  const turned = await paint(page);
  await expect(page.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(async () => apart(await paint(page), turned)).toBeGreaterThan(2);
  await page.getByRole('button', { name: 'Zoom out' }).click();
  await expect.poll(async () => apart(await paint(page), turned)).toBeLessThan(1);
});

test('explains a broken link and still opens', async ({ page }) => {
  await open(page, '/design?d=2.nope');
  await expect(page.getByRole('status')).toContainText('That link didn’t open');
});

test('sends the design with the request', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Lilac Swags' }).click();
  await step(page, 'Request');
  await expect(page.getByText('Pleats and swags in white with lavender')).toBeVisible();
  await page.getByLabel('What’s the occasion?').selectOption('engagement');
  await page.getByLabel('When is it?').fill(futureDate());
  await page.getByLabel('How many guests?').selectOption('50 to 100');
  await page.getByLabel('City or venue').fill('Rockville, MD');
  await page.getByLabel('Your name').fill('Ayşe Demir');
  await page.getByLabel('Mobile number').fill('(301) 555-0123');
  const request = page.waitForRequest('**/api/inquiries');
  await page.locator('form').getByRole('button', { name: 'Check My Date' }).click();
  expect((await request).postDataJSON().design).toMatch(/^2\.m\.swags_white_lavender\./);
  await expect(page.getByRole('heading', { name: 'Preview Request Accepted' })).toBeFocused();
});

test('dresses guest tables to match the stage, and sends both', async ({ page }) => {
  const problems = await open(page);
  let last = await paint(page);
  const changes = async (what: string) => { await expect.poll(async () => apart(await paint(page), last), what).toBeGreaterThan(.12); last = await paint(page); };
  await page.getByRole('button', { name: 'Red and Gold' }).click();
  await changes('stage');
  await page.getByRole('button', { name: 'Guest Tables', exact: true }).click();
  await changes('table');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Design Your Guest Tables');
  // It starts in the stage's cloth and flowers.
  await expect(picture(page)).toHaveAccessibleName(/^Your guest table.*Tablecloth: champagne.*red/i);
  await page.getByLabel('How many tables').fill('14');
  await page.getByLabel('How many tables').blur();
  await step(page, 'Linens');
  await page.getByRole('radio', { name: 'Overlay' }).check();
  await changes('overlay');
  await page.getByRole('radio', { name: 'Covers and sashes' }).check();
  await changes('chairs');
  await step(page, 'Centerpiece');
  await page.getByRole('radio', { name: 'Tall stand' }).check();
  await changes('centerpiece');
  // Votives are too small for this coarse check of the picture, so look at the link and the wording.
  await page.getByRole('checkbox', { name: 'Votive candles' }).uncheck();
  await expect(page).toHaveURL(/\.none\.light\.14\./);
  await expect(picture(page)).not.toHaveAccessibleName(/votive/);
  await drawn(page);
  last = await paint(page);
  await step(page, 'Places');
  await page.getByRole('radio', { name: 'Standing fan' }).check();
  await changes('napkins');
  await page.getByRole('button', { name: 'Undo' }).click();
  await changes('undo');
  // A refresh brings back both, still on the table.
  await page.reload();
  await expect(picture(page)).toHaveAccessibleName(/^Your guest table.*About 14.*Tall stand/i);
  await page.getByRole('button', { name: 'Stage', exact: true }).click();
  await expect(picture(page)).toHaveAccessibleName(/^Your stage/);
  await step(page, 'Request');
  await expect(page.getByRole('checkbox', { name: 'Your stage' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Your guest tables' })).toBeChecked();
  await expect(page.locator('input[name="design"]')).toHaveValue(/^2\./);
  await expect(page.locator('input[name="table"]')).toHaveValue(/^1\.round_champagne.*\.14\.\d+$/);
  await page.getByRole('checkbox', { name: 'Your stage' }).uncheck();
  await expect(page.locator('input[name="design"]')).toHaveCount(0);
  await expect(page).not.toHaveURL(/d=/);
  expect(problems).toEqual([]);
});

test('opens a table link by itself, and fits every screen width', async ({ page }) => {
  const problems = await open(page, '/design?t=1.long_white_smooth.runner_sage.garland_gold_1.rose_white~ranunculus_cream.eucalyptus_any.gold.flat_sage.plain_sage.tapers_menus.light.0.4');
  await expect(picture(page)).toHaveAccessibleName(/^Your guest table/);
  for (const name of ['Start', 'Linens', 'Centerpiece', 'Places', 'Request']) {
    await step(page, name);
    for (const width of [320, 390, 620, 768, 900, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${name} at ${width}px`).toBe(0);
    }
  }
  // Nobody asked for a stage, so none goes along.
  await expect(page.getByRole('checkbox', { name: 'Your stage' })).not.toBeChecked();
  await expect(page.locator('input[name="table"]')).toHaveCount(1);
  await expect(page.locator('input[name="design"]')).toHaveCount(0);
  expect(problems).toEqual([]);
});
