import { test, expect, type Page } from '@playwright/test';

// One or more tests per requirement in SPEC.md. Test names start with the requirement ID.

const HEADLINE = 'Sell in 30 languages by Friday';
const PUSH_LITERAL = 'window.dataLayer.push({event: "generate_lead", plan: "starter"})';

const submitButton = (page: Page) => page.locator('#signup-form [type="submit"]');

async function leadEvents(page: Page) {
  return page.evaluate(() =>
    ((window as any).dataLayer ?? []).filter((e: any) => e && e.event === 'generate_lead'),
  );
}

/** The error must be shown right next to its input: visible, linked by aria, and close on screen. */
async function expectErrorNextTo(page: Page, field: 'name' | 'email') {
  const input = page.locator(`#${field}`);
  const error = page.locator(`#${field}-error`);
  await expect(error).toBeVisible();
  await expect(error).not.toHaveText('');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAttribute('aria-describedby', new RegExp(`(^|\\s)${field}-error(\\s|$)`));

  const a = (await input.boundingBox())!;
  const b = (await error.boundingBox())!;
  const dx = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.width, b.x + b.width));
  const dy = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.height, b.y + b.height));
  expect(Math.hypot(dx, dy), `#${field}-error should be right next to #${field}`).toBeLessThan(60);
}

async function expectNoError(page: Page, field: 'name' | 'email') {
  await expect(page.locator(`#${field}-error`)).toHaveText('');
  await expect(page.locator(`#${field}`)).not.toHaveAttribute('aria-invalid', 'true');
}

let pageErrors: string[];

test.beforeEach(async ({ page }) => {
  pageErrors = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('console', (msg) => msg.type() === 'error' && pageErrors.push(msg.text()));
  await page.goto('/');
});

test.afterEach(() => {
  expect(pageErrors, 'no JavaScript or console errors').toEqual([]);
});

test('R1 the only h1 is exactly the required headline', async ({ page }) => {
  await expect(page.locator('h1')).toHaveCount(1);
  expect(await page.locator('h1').textContent()).toBe(HEADLINE);
});

test('R2 three benefit blocks, each with a heading and text', async ({ page }) => {
  const benefits = page.getByTestId('benefit');
  await expect(benefits).toHaveCount(3);
  for (const benefit of await benefits.all()) {
    await expect(benefit.locator('h2, h3')).toHaveCount(1);
    expect((await benefit.innerText()).trim().length).toBeGreaterThan(40);
  }
});

test('R3 pricing card: Starter, $19/month', async ({ page }) => {
  const card = page.getByTestId('pricing-card');
  await expect(card).toHaveCount(1);
  await expect(card).toBeVisible();
  await expect(card).toContainText('Starter');
  const text = (await card.textContent())!.replace(/\s+/g, ' ');
  expect(text).toMatch(/\$19\s*\/\s*month/);
});

test('R4 signup form with labelled name and email fields', async ({ page }) => {
  await expect(page.locator('#signup-form')).toHaveCount(1);
  await expect(page.locator('#signup-form')).toHaveAttribute('novalidate', '');
  await expect(page.locator('#name')).toHaveAttribute('name', 'name');
  await expect(page.locator('#email')).toHaveAttribute('name', 'email');
  await expect(page.locator('#email')).toHaveAttribute('type', 'email');
  await expect(page.locator('label[for="name"]')).toBeVisible();
  await expect(page.locator('label[for="email"]')).toBeVisible();
});

test('R5 empty submit: errors next to both fields, focus on the first, no push', async ({ page }) => {
  await submitButton(page).click();
  await expectErrorNextTo(page, 'name');
  await expectErrorNextTo(page, 'email');
  await expect(page.locator('#name')).toBeFocused();
  await expect(page.locator('#signup-success')).toBeHidden();
  expect(await leadEvents(page)).toEqual([]);
});

test('R5 whitespace-only name counts as empty', async ({ page }) => {
  await page.fill('#name', '   ');
  await page.fill('#email', 'olena@example.com');
  await submitButton(page).click();
  await expectErrorNextTo(page, 'name');
  await expectNoError(page, 'email');
  expect(await leadEvents(page)).toEqual([]);
});

for (const bad of ['abc', 'olena@example', 'olena example@shop.com', '@example.com']) {
  test(`R5 invalid email "${bad}" shows only the email error`, async ({ page }) => {
    await page.fill('#name', 'Olena');
    await page.fill('#email', bad);
    await submitButton(page).click();
    await expectErrorNextTo(page, 'email');
    await expectNoError(page, 'name');
    await expect(page.locator('#email')).toBeFocused();
    expect(await leadEvents(page)).toEqual([]);
  });
}

test('R5 fixing the field clears its error on the next submit', async ({ page }) => {
  await submitButton(page).click();
  await page.fill('#name', 'Olena');
  await page.fill('#email', 'nope');
  await submitButton(page).click();
  await expectNoError(page, 'name');
  await expectErrorNextTo(page, 'email');
});

test('R6 R7 valid submit: success message, no reload, exactly one push', async ({ page }) => {
  const urlBefore = page.url();
  await page.evaluate(() => ((window as any).__sameDocument = true));

  await page.fill('#name', 'Olena');
  await page.fill('#email', '  olena@example.com  ');
  await submitButton(page).click();

  await expect(page.locator('#signup-success')).toBeVisible();
  await expect(page.locator('#signup-success')).not.toHaveText('');
  expect(await page.evaluate(() => (window as any).__sameDocument), 'page must not reload').toBe(true);
  expect(page.url()).toBe(urlBefore);
  expect(await leadEvents(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
});

test('R6 R7 Enter key submits; invalid then valid gives exactly one push', async ({ page }) => {
  await page.fill('#name', 'Olena');
  await page.fill('#email', 'bad');
  await page.press('#email', 'Enter');
  expect(await leadEvents(page)).toEqual([]);

  await page.fill('#email', 'olena@example.com');
  await page.press('#email', 'Enter');
  await expect(page.locator('#signup-success')).toBeVisible();
  expect(await leadEvents(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
});

test('R7 a double submit still pushes only once', async ({ page }) => {
  await page.fill('#name', 'Olena');
  await page.fill('#email', 'olena@example.com');
  await page.locator('#signup-form').evaluate((form: HTMLFormElement) => {
    form.requestSubmit();
    if (form.isConnected) form.requestSubmit();
  });
  await expect(page.locator('#signup-success')).toBeVisible();
  expect(await leadEvents(page)).toHaveLength(1);
});

test('R7 the push is written literally in the served HTML', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain(PUSH_LITERAL);
});

test('R8 title, description, Open Graph and canonical', async ({ page, request }) => {
  const content = (selector: string) => page.locator(selector).getAttribute('content');

  const title = await page.title();
  expect(title.trim().length).toBeGreaterThan(0);
  expect(title.length).toBeLessThanOrEqual(60);

  for (const selector of [
    'meta[name="description"]',
    'meta[property="og:title"]',
    'meta[property="og:description"]',
    'meta[property="og:image"]',
    'link[rel="canonical"]',
  ]) {
    await expect(page.locator(selector), `exactly one ${selector}`).toHaveCount(1);
  }

  const description = (await content('meta[name="description"]'))!;
  expect(description.trim().length).toBeGreaterThan(50);
  expect(description.length).toBeLessThanOrEqual(160);
  expect((await content('meta[property="og:title"]'))!.trim()).not.toBe('');
  expect((await content('meta[property="og:description"]'))!.trim()).not.toBe('');

  const canonical = (await page.locator('link[rel="canonical"]').getAttribute('href'))!;
  expect(canonical).toMatch(/^https:\/\/[^/]+\//);

  const ogImage = (await content('meta[property="og:image"]'))!;
  expect(ogImage).toMatch(/^https:\/\//);
  expect(new URL(ogImage).host, 'og:image on the same domain as canonical').toBe(new URL(canonical).host);

  // The image file must exist in this build, be a PNG, and be 1200x630.
  const res = await request.get(new URL(ogImage).pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('image/png');
  const png = await res.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test('R9 no horizontal scrolling at 390 px, also with errors and after success', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  const overflow = () =>
    page.evaluate(() => {
      const width = document.documentElement.clientWidth;
      const tooWide = [...document.querySelectorAll('body *')]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.right > width + 1;
        })
        .map((el) => `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${el.className ? '.' + String(el.className).split(' ').join('.') : ''}`);
      return { scrollWidth: document.documentElement.scrollWidth, width, tooWide };
    });

  const check = async (when: string) => {
    const o = await overflow();
    expect(o.scrollWidth, `page scrolls sideways ${when}`).toBeLessThanOrEqual(o.width);
    expect(o.tooWide, `elements wider than the screen ${when}`).toEqual([]);
  };

  await check('on load');
  await submitButton(page).click();
  await check('with errors shown');
  await page.fill('#name', 'Olena');
  await page.fill('#email', 'olena@example.com');
  await submitButton(page).click();
  await check('after success');
});

test('R9 inputs use at least 16px text (no iOS zoom on focus)', async ({ page }) => {
  for (const id of ['#name', '#email']) {
    const size = await page.locator(id).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size, `${id} font-size`).toBeGreaterThanOrEqual(16);
  }
});

test('basics: lang, viewport meta, no external scripts or fonts', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="viewport"]')).toHaveCount(1);
  const external = await page.evaluate(() =>
    [...document.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="preload"][as="font"]')]
      .map((el) => el.getAttribute('src') ?? el.getAttribute('href'))
      .filter((url) => url && /^https?:\/\//.test(url) && !url.startsWith(location.origin)),
  );
  expect(external).toEqual([]);
});
