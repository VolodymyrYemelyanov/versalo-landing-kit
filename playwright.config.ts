import { defineConfig } from '@playwright/test';

// `npm test` builds the site first, then Playwright starts `npm run serve` (scripts/serve-dist.mjs)
// and runs every test at phone width (390 px, the width in the spec) and at desktop width.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4322',
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run serve',
    url: 'http://127.0.0.1:4322',
    // Safe to reuse: serve-dist.mjs reads dist/ from disk on every request, and `npm test` rebuilds first.
    // With false, a server left running for the Playwright MCP or Lighthouse makes the tests fail with
    // "port 4322 is already used".
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    {
      name: 'phone-390',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
    },
    {
      name: 'desktop',
      use: { viewport: { width: 1280, height: 800 } },
    },
  ],
});
