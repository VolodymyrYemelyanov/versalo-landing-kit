// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Production URL. Canonical and og:image are built from it, so they are absolute.
  // Update it right after the first Vercel deploy if the project name differs.
  site: 'https://versalo-landing.vercel.app',
  build: {
    // Inline all CSS into the HTML: no render-blocking stylesheet request (PageSpeed).
    inlineStylesheets: 'always',
  },
});
