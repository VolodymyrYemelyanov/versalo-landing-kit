---
name: verify-landing
description: Full pre-deploy and post-deploy check of the Versalo landing page against SPEC.md - tests, Lighthouse, live meta tags and mobile PageSpeed. Use before every push to main, after every deploy, and whenever the user asks "is it ready" or "check the page".
---

# Verify the Versalo landing page

Run the steps in order and stop at the first failure: report it and propose a fix.

## 1. Exact strings and build

```bash
grep -rnF 'Sell in 30 languages by Friday' src
grep -rnF 'window.dataLayer.push({event: "generate_lead", plan: "starter"})' src
npm run build
grep -c 'window.dataLayer.push({event: "generate_lead", plan: "starter"})' dist/index.html
```

Both greps on `src` must print a line, and the last one must print `1`: the literal has to survive into the built HTML.

## 2. Tests

```bash
npm test
```

All tests must pass. If one fails, read the Playwright error before changing anything. Fix the page, not the test, unless the test contradicts SPEC.md.

## 3. Look at it

Start `npm run serve` in the background. With the Playwright MCP, open http://localhost:4321 at 390x844 and at 1280x800 and take screenshots. Try an empty submit, `abc` as the email, then a valid submit. Check in the console that `window.dataLayer` has exactly one `generate_lead`.

## 4. Lighthouse (local, mobile)

With `npm run serve` still running:

```bash
npm run lighthouse
```

Stop the server afterwards. Read `categories.performance.score`, `accessibility`, `best-practices` and `seo` from `lighthouse-report.json`. A local performance score under 0.95 means PageSpeed may drop below 90: find the cause in `audits` and fix it.

## 5. After a deploy: the live URL

Take the production URL from `site` in `astro.config.mjs`.

```bash
URL="https://<project>.vercel.app/"
curl -s "$URL" | grep -oE '<title>[^<]*</title>|<meta (name="description"|property="og:[a-z:]+")[^>]*>|<link rel="canonical"[^>]*>'
curl -sI "${URL}og.png" | grep -iE '^HTTP|content-type'
curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${URL}&strategy=mobile&category=performance" | grep -m1 '"score"'
```

- Canonical and `og:image` must be absolute `https://` URLs on the production domain.
- `og.png` must return `200` and `image/png`.
- Without an API key the PageSpeed API may answer with a quota error (429). Then ask the user to run https://pagespeed.web.dev on the URL (Mobile tab) and paste the score.

## 6. Report

Give a checklist R1 to R11 with PASS, FAIL or UNVERIFIED, and update the "Verification" section of `README.md` with the date and the PageSpeed score.
