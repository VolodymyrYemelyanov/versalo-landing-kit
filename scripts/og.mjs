// Renders scripts/og-template.html to public/og.png at 1200x630 (the Open Graph size).
// Run with: npm run og
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const template = new URL('./og-template.html', import.meta.url);
const output = fileURLToPath(new URL('../public/og.png', import.meta.url));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(template.href);
await page.screenshot({ path: output, type: 'png' });
await browser.close();

console.log(`Wrote ${output}`);
