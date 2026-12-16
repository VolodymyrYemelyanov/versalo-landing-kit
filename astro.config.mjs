// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Production URL. Canonical and og:image are built from it, so they are absolute.
  // versalo-landing.vercel.app is taken by another project, so the Vercel project must be named
  // versalo-landing-yemelyanov. Update this if the deployed name differs.
  site: 'https://versalo-landing-yemelyanov.vercel.app',
  build: {
    // Inline all CSS into the HTML: no render-blocking stylesheet request (PageSpeed).
    inlineStylesheets: 'always',
  },
});
