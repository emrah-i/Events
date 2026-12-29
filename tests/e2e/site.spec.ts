import { expect, test, type Locator, type Page } from '@playwright/test';
import { futureDate } from '../fixtures';

const send = (page: Page) => page.locator('form').getByRole('button', { name: 'Check My Date' });

/** Measures the real position. `toBeInViewport` can report a stale answer when the computer is busy. */
const expectOnScreen = (target: Locator, message = 'fully on screen') => expect.poll(() => target.evaluate(element => {
  const { top, bottom, height } = element.getBoundingClientRect();
  return height > 0 && top >= 0 && bottom <= innerHeight;
}), message).toBe(true);

async function open(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => { if (['error', 'warning'].includes(message.type())) problems.push(message.text()); });
  await page.goto('/');
  await expect(send(page)).toBeEnabled();
  return problems;
}

async function fill(page: Page) {
  await page.getByLabel('What’s the occasion?').selectOption('henna');
  await page.getByLabel('When is it?').fill(futureDate());
  await page.getByLabel('How many guests?').selectOption('50 to 100');
  await page.getByLabel('City or venue').fill('Rockville, MD');
  await page.getByLabel('Your name').fill('Ayşe Demir');
  await page.getByLabel('Mobile number').fill('(301) 555-0123');
}

test('loads cleanly and fits every screen width', async ({ page }) => {
  const problems = await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wedding and Event Decor, Set Up for You');
  for (const width of [320, 390, 620, 768, 900, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px`).toBe(0);
    expect((await page.getByRole('banner').getByText('Events by Mira').boundingBox())!.height, `name on one line at ${width}px`).toBeLessThan(40);
    expect(await page.getByRole('banner').evaluate(header => {
      const row = header.firstElementChild!;
      const edge = row.getBoundingClientRect().right - parseFloat(getComputedStyle(row).paddingRight);
      return [...header.querySelectorAll('.button')].filter(button => button.getBoundingClientRect().right > edge + 1 || button.clientHeight > 46).length;
    }), `header buttons fit at ${width}px`).toBe(0);
  }
  expect(problems).toEqual([]);
});

test('keeps the main button on the first screen', async ({ page, isMobile }) => {
  await open(page);
  const button = page.locator('#hero-actions .button-primary');
  await expectOnScreen(button);
  if (isMobile) return;
  for (const [width, height] of [[1024, 768], [1366, 640], [1920, 900], [2560, 1200]]) {
    await page.setViewportSize({ width, height });
    await expectOnScreen(button, `${width}x${height}`);
  }
});

test('dims the lights and brings them back', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Dim the Lights' }).click();
  await expect(page.locator('.hero')).toHaveAttribute('data-lights', 'low');
  await expect(page.locator('.hero-candle img')).toHaveCSS('opacity', '1');
  await page.getByRole('button', { name: 'Lights Up' }).click();
  await expect(page.locator('.hero')).not.toHaveAttribute('data-lights');
});

test('the hall plan matches its list', async ({ page }) => {
  await open(page);
  const plan = page.getByRole('img', { name: /^Plan of a hall.*music table.*straight from the entrance/ });
  await expect(plan).toBeVisible();
  const numbers = await page.locator('.room-list li').evaluateAll(items => items.map((_, index) => String(index + 1)));
  await expect(plan.locator('.plan-label')).toHaveText(numbers);
});

test('a celebration fills in the form', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'Check my date for Henna Night' }).click();
  await expect(page.getByLabel('What’s the occasion?')).toHaveValue('henna');
  await expectOnScreen(page.locator('.field-hint'));
});

test('a look opens larger, joins the request, and can be removed', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'View Garden Table larger' }).click();
  const viewer = page.getByRole('dialog');
  await expect(viewer.getByText('1 of 7')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(viewer).toHaveAccessibleName('Cream Arches');
  await viewer.getByRole('button', { name: 'Use This Look' }).click();
  await expect(viewer).toHaveCount(0);
  await expect(page.locator('input[name="look"]')).toHaveValue('Cream Arches');
  await page.getByRole('button', { name: 'Remove Cream Arches' }).click();
  await expect(page.locator('input[name="look"]')).toHaveCount(0);
});

test('closes the larger photo with Escape and returns to the page', async ({ page, browserName }) => {
  await open(page);
  const photo = page.getByRole('button', { name: 'View Garden Table larger' });
  await photo.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // Safari doesn't focus a tapped button, so it has nothing to return to.
  if (browserName !== 'webkit') await expect(photo).toBeFocused();
});

test('shows what to fix and moves to the first problem', async ({ page }) => {
  await open(page);
  await send(page).click();
  await expect(page.getByLabel('What’s the occasion?')).toBeFocused();
  await expect(page.locator('.field-error')).toHaveCount(6);
  await page.getByLabel('Not decided yet').check();
  await expect(page.locator('.field-error')).toHaveCount(5);
  await expect(page.getByLabel('When is it?')).toBeDisabled();
});

test('sends a request and confirms it', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'Use this look Garden Table' }).click();
  await fill(page);
  const request = page.waitForRequest('**/api/inquiries');
  await send(page).click();
  expect((await request).postDataJSON()).toMatchObject({ type: 'henna', guests: '50 to 100', look: 'Garden Table', method: 'text' });
  await expect(page.getByRole('heading', { name: 'Preview Request Accepted' })).toBeFocused();
  await page.getByRole('button', { name: 'Send Another Request' }).click();
  await expect(page.getByLabel('Your name')).toHaveValue('');
});

test('accepts a request without a date', async ({ page }) => {
  await open(page);
  await fill(page);
  await page.getByLabel('Not decided yet').check();
  await send(page).click();
  await expect(page.locator('#request-sent')).toBeVisible();
});

test('keeps the details and the same key when a send fails', async ({ page }) => {
  await open(page);
  const keys: string[] = [];
  await page.route('**/api/inquiries', route => {
    keys.push(route.request().postDataJSON().key);
    return keys.length === 1 ? route.abort() : route.continue();
  });
  await fill(page);
  await send(page).click();
  await expect(page.getByRole('alert')).toContainText('couldn’t reach the server');
  await expect(page.getByLabel('Your name')).toHaveValue('Ayşe Demir');
  await send(page).click();
  await expect(page.locator('#request-sent')).toBeVisible();
  expect(keys[0]).toBe(keys[1]);
});

test('shows the bottom button on phones only between the hero and the form', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await open(page);
  const bar = page.locator('.mobile-bar');
  await expect(bar).not.toHaveAttribute('data-visible');
  await page.locator('.celebrations li:nth-child(3)').scrollIntoViewIfNeeded();
  await expect(bar).toHaveAttribute('data-visible');
  await page.locator('.request-card').scrollIntoViewIfNeeded();
  await expect(bar).not.toHaveAttribute('data-visible');
});

test('shows a real 404 page', async ({ page }) => {
  expect((await page.goto('/nothing-here'))?.status()).toBe(404);
  await page.getByRole('link', { name: 'Back to the Home Page' }).click();
  await expect(page).toHaveURL('/');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('still shows the prices, answers and email address', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('From $3,500', { exact: true })).toBeVisible();
    await page.getByText('What changes the price?').click();
    await expect(page.getByText('The size of the stage')).toBeVisible();
    await expect(page.locator('noscript p')).toContainText('This form needs JavaScript.');
  });
});
