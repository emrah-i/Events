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
    expect(await page.getByRole('banner').evaluate(header => {
      const [bar, mark] = [header, header.querySelector('.logo')!].map(part => part.getBoundingClientRect());
      const next = [...header.querySelectorAll('nav, .button')].map(part => part.getBoundingClientRect()).filter(box => box.width);
      return mark.width > 120 && mark.top >= bar.top && mark.bottom <= bar.bottom && next.every(box => box.left >= mark.right + 8);
    }), `logo fits at ${width}px`).toBe(true);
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

test('dims the lights on the whole page and brings them back', async ({ page }) => {
  await open(page);
  // Playwright scrolls when it has to retry a click on a moving button, and the header fills in once the page scrolls.
  await page.locator('.hero-copy').evaluate(copy => Promise.all(copy.getAnimations({ subtree: true }).filter(item => item.timeline === document.timeline).map(item => item.finished)));
  // The brightest channel of each part's background, from 0 to 255.
  const brightness = () => page.evaluate(() => ['body', '.site-header', '.hero', '.room', '.request', '.request-card', '#name', '.site-footer', '.mobile-bar']
    .map(part => Math.max(...getComputedStyle(document.querySelector(part)!).backgroundColor.match(/[\d.]+/g)!.slice(0, 3).map(Number))));
  const before = await brightness();
  // By keyboard, so the button's own hover fade isn't counted below.
  await page.getByRole('button', { name: 'Dim the Lights' }).press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-lights', 'low');
  await expect(page.locator('.hero-candle img')).toHaveCSS('opacity', '1');
  // Read right away: nothing may still be fading behind the rest.
  expect(Math.max(...await brightness())).toBeLessThan(80);
  expect(await page.evaluate(() => document.getAnimations().filter(item => item instanceof CSSTransition).length)).toBe(0);
  // The page ignores clicks until the fade is over.
  await page.waitForFunction(() => !document.getAnimations().some(item => (item.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')));
  await page.getByRole('button', { name: 'Lights Up' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-lights');
  expect(await brightness()).toEqual(before);
});

test('the hall plan matches its list', async ({ page }) => {
  await open(page);
  const plan = page.getByRole('img', { name: /^Plan of a hall.*music table.*doorways on both sides/ });
  await expect(plan).toBeVisible();
  const numbers = await page.locator('.room-list li').evaluateAll(items => items.map((_, index) => String(index + 1)));
  await expect(plan.locator('.plan-label')).toHaveText(numbers);
});

test('a celebration fills in the form', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: 'Henna Night' }).click();
  await page.getByRole('link', { name: 'Check My Date for Henna Night' }).click();
  await expect(page.getByLabel('What’s the occasion?')).toHaveValue('henna');
  await expectOnScreen(page.locator('.field-hint'));
});

test('the string of lights shows one celebration at a time', async ({ page }) => {
  await open(page);
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(7);
  const panels = page.getByRole('tabpanel');
  await expect(panels).toHaveCount(1);
  await expect(panels).toHaveAccessibleName('Weddings');
  // Arrow keys move along the string and wrap around at the ends.
  await tabs.nth(2).focus();
  await page.keyboard.press('End');
  await expect(tabs.last()).toBeFocused();
  await expect(panels).toHaveAccessibleName('More Celebrations');
  await page.keyboard.press('ArrowRight');
  await expect(panels).toHaveCount(1);
  await expect(panels).toHaveAccessibleName('Engagements');
  await expect(panels.getByRole('link')).toHaveCount(1);
});

test('every other celebration can be found and requested', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: 'More Celebrations' }).click();
  const panel = page.getByRole('tabpanel');
  await expect(panel).toHaveCount(1);
  const lists = panel.getByRole('list');
  await expect(lists).toHaveCount(1);
  await expect(lists).toHaveAccessibleName('Weddings');
  await expect(lists.getByRole('link', { name: 'Walima' })).toBeVisible();
  await panel.getByRole('button', { name: 'Family & Holidays' }).click();
  await expect(lists).toHaveCount(1);
  await lists.getByRole('link', { name: 'Graduation' }).click();
  await expect(page.getByLabel('What’s the occasion?')).toHaveValue('graduation');
  await expectOnScreen(page.getByLabel('What’s the occasion?'));
});

test('a see-through note explains each of them', async ({ page, isMobile }) => {
  await open(page);
  await page.getByRole('tab', { name: 'More Celebrations' }).click();
  const walima = page.getByRole('link', { name: 'Walima' });
  await expect(walima).toHaveAccessibleDescription(/dinner after the nikkah.*\(Muslim\)\.$/);
  const note = page.getByRole('tooltip');
  if (isMobile) {
    // A note on touch would cost a second tap.
    await walima.tap();
    await expect(page.getByLabel('What’s the occasion?')).toHaveValue('walima');
    return;
  }
  for (const link of await page.locator('.more-groups .active a').all()) {
    await link.hover();
    await expect(note).toHaveCount(1);
    const [left, right, width] = await note.evaluate(tip => { const box = tip.getBoundingClientRect(); return [box.left, box.right, innerWidth]; });
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(width);
  }
  await walima.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await page.mouse.move(0, 0);
  await expect(note).toHaveCount(1); // The others have faded out.
  await expect(note).toHaveText(/dinner after the nikkah/);
  await page.keyboard.press('Escape');
  await expect(note).toHaveCount(0);
});

test('outlined buttons fill in without an edge, and the header leads to the questions', async ({ page, isMobile }) => {
  await open(page);
  const questions = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Questions' });
  if (isMobile) return expect(questions).toBeHidden();
  const button = page.getByRole('button', { name: 'Dim the Lights' });
  await button.hover();
  await expect.poll(() => button.evaluate(item => { const { backgroundColor, boxShadow } = getComputedStyle(item); return boxShadow.startsWith(backgroundColor); })).toBe(true);
  await questions.click();
  await expect(page.locator('#questions')).toBeFocused();
});

test('people with their own idea are taken to the form', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'Tell Us Your Idea' }).click();
  await expectOnScreen(page.getByLabel('What’s the occasion?'));
});

test('designer links lead home, and no designer link or phone number shows', async ({ page }) => {
  await page.goto('/design?d=1.box.1');
  await expect(page).toHaveURL(/:\d+\/$/);
  await open(page);
  await expect(page.locator('a[href*="/design"], a[href^="tel:"]')).toHaveCount(0);
  // The pictures use scans that must be credited.
  await expect(page.locator('.picture-credits li')).toHaveCount(4);
});

test('lights draw themselves when they reach the screen', async ({ page }) => {
  await open(page);
  const heading = page.locator('#looks-title');
  await expect(heading.locator('.lit')).toHaveClass(/waiting/);
  await heading.evaluate(item => item.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(heading.locator('.lit')).not.toHaveClass(/waiting/);
  await expect(heading.locator('.bulb').last()).toHaveCSS('opacity', '1');
});

test('people who prefer less motion see everything right away', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await expect(page.locator('.waiting')).toHaveCount(0);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('the landing photo reaches both sides and fades into the page', async ({ page, isMobile }) => {
  test.skip(isMobile);
  await open(page);
  for (const width of [1024, 1440, 1920, 2560, 3440]) {
    await page.setViewportSize({ width, height: 900 });
    const { right, mask, fade, page: color } = await page.locator('.hero').evaluate(hero => ({
      right: hero.querySelector('.hero-stage img')!.getBoundingClientRect().right,
      mask: getComputedStyle(hero.querySelector('.hero-stage')!).maskImage,
      fade: getComputedStyle(hero, '::after').backgroundImage,
      page: getComputedStyle(document.body).backgroundColor,
    }));
    expect(right, `${width}px`).toBeGreaterThanOrEqual(width);
    expect(mask).toMatch(/^linear-gradient\(90deg, rgba\(0, 0, 0, 0\)/);
    // The fade ends in the page's own color, so nothing shows where the next part starts.
    expect(fade.endsWith(`${color})`), fade).toBe(true);
  }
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
  await page.locator('.occasions').scrollIntoViewIfNeeded();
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

test('opening the privacy note moves nothing else in the footer', async ({ page }) => {
  await open(page);
  for (const width of [320, 390, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const places = () => page.locator('.site-footer').evaluate(footer => [...footer.querySelectorAll('.footer-brand, ul, .copyright, summary')].map(item => {
      const [a, b] = [item.getBoundingClientRect(), footer.getBoundingClientRect()];
      return [Math.round(a.left - b.left), Math.round(a.top - b.top)];
    }));
    const before = await places();
    await page.getByText('How we use your details').click();
    await expect(page.locator('.privacy p')).toBeVisible();
    expect(await places(), `${width}px`).toEqual(before);
    await page.getByText('How we use your details').click();
  }
});
