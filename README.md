# Versalo landing page

A one-page landing page for Versalo, a fictional app that translates Shopify stores into 30 languages in one click. Built as a work sample; the requirements are in [SPEC.md](SPEC.md) (R1 to R11).

**Live:** https://versalo-landing-yemelyanov.vercel.app/

## Stack

- [Astro](https://astro.build) with static output, plain CSS and one small inline vanilla JS script (about 1.4 KB). No UI framework, no web fonts, no third-party scripts, no raster images on the page.
- Hosted on Vercel (Hobby plan), deployed from `main`.
- Playwright for the tests, Lighthouse for performance.

## Run it

Requires Node.js 20 or newer.

```bash
npm ci
npx playwright install chromium   # first time only, for the tests and the OG image

npm run dev          # dev server on http://localhost:4321
npm run build        # static build into dist/
npm run serve        # serve dist/ on http://127.0.0.1:4322
npm test             # build, then run the Playwright tests (phone 390x844 and desktop 1280x800)
npm run lighthouse   # mobile Lighthouse on http://127.0.0.1:4322 (start `npm run serve` first)
npm run og           # regenerate public/og.png (1200x630) from scripts/og-template.html
```

## Project layout

```
src/layouts/Base.astro          <html>, <head> (SEO, Open Graph, Twitter tags) and the design tokens
src/pages/index.astro           the page: composes the sections
src/components/Hero.astro       the only <h1>, the CTA, and the EN/FR product preview (HTML, CSS, inline SVG)
src/components/Benefits.astro   three benefit blocks
src/components/Pricing.astro    the Starter pricing card
src/components/SignupForm.astro the form, the success message and the inline script
src/components/Footer.astro
public/og.png, public/favicon.svg
tests/landing.spec.ts           Playwright tests, named by requirement ID
```

## No backend

The spec asks only for a success message, so the form sends nothing anywhere. On a valid submit the script removes the form, shows the success message and pushes one `generate_lead` event to `window.dataLayer` (a plain array; no analytics library is loaded). The success message says it is a demo.

The form has `method="post"` so that, if JavaScript fails, the email never ends up in a URL. On this static host such a POST has no handler and gets an error page.

In production the form would:

- POST to an API endpoint (or a form service) over HTTPS, showing the success message only after a successful response and an error message otherwise;
- validate the name and email again on the server, never trusting the client;
- add rate limiting and spam protection (for example a honeypot field), and store or forward the lead with consent text that matches the privacy policy.

## Verification

`npm test` runs every test at phone (390x844) and desktop (1280x800) size: 38 tests, all passing on the `feat/landing` branch. Every test also fails on any JavaScript or console error.

| ID | Requirement | How it was verified |
|----|-------------|---------------------|
| R1 | `<h1>` is exactly `Sell in 30 languages by Friday` | Test: one `<h1>`, exact text. A Stop hook also checks the string is in `src/` after every Claude Code turn. |
| R2 | Three benefit blocks for Shopify store owners | Test: three `data-testid="benefit"` blocks, each with one heading and text. Copy reviewed by hand: no statistics, testimonials, logos or features beyond the spec. |
| R3 | Pricing card: `Starter`, `$19/month` | Test on the card text. |
| R4 | Form with `name` and `email` | Test: field names, `type="email"`, visible labels, `novalidate`. |
| R5 | Custom errors next to the fields | Tests: empty submit, whitespace-only name, four invalid emails; each error is visible, linked with `aria-describedby`/`aria-invalid` and less than 60 px from its input; focus goes to the first invalid field. Checked by hand with the Playwright MCP at both sizes. |
| R6 | Success message without reload | Test: a marker set on `window` before the submit is still there afterwards, and the URL does not change. Checked by hand. |
| R7 | `window.dataLayer.push({event: "generate_lead", plan: "starter"})` exactly once, only on success | Tests: no push on invalid submits, exactly one after a valid one, one after a double submit, and the literal is present in the served HTML. Checked by hand in the browser console. |
| R8 | Title, description, OG tags, absolute canonical and `og:image`, 1200x630 PNG | Test: tags present, lengths, `https://` URLs on the same domain, and the PNG served with the right size. After deploy: fetch `og:image` and the canonical URL as declared on the live page (see the `verify-landing` skill). |
| R9 | No horizontal scrolling at 390 px | Test at 390x844 on load, with errors shown and after success; inputs use 16 px or larger text. Screenshots checked by hand. |
| R10 | Mobile PageSpeed 90 or more | **TODO:** run https://pagespeed.web.dev on the live URL (Mobile) and record the score and date here. |
| R11 | Free host, public repo, stays online | **TODO:** after the first production deploy. |

PageSpeed (mobile): **TODO** (score, date)

## AI usage

The page was built with Claude Code, with the project rules in `CLAUDE.md`, a design skill (`.claude/skills/versalo-design`), a verification skill (`.claude/skills/verify-landing`), and a read-only `spec-reviewer` subagent.

**What Claude Code generated:** the plan (component structure, copy, palette, list of ambiguous requirements), all files under `src/`, `public/favicon.svg`, the restyled `scripts/og-template.html` and `public/og.png`, and this README. The Playwright tests were written before the page and were not changed.

**What was checked by hand:**

- the plan and its open questions, decided by the owner before any code was written (CTA text, what the success state replaces, when errors clear, where "demo" is mentioned);
- screenshots at 390x844 and 1280x800, and the form flow in the browser: empty submit, `abc` as the email, valid submit, `window.dataLayer` in the console;
- the diff of the inline script and the `<head>` before committing.

**What review caught and changed:**

- **Invented "free trial" CTA.** The design skill suggested "Start your free trial" as an example CTA, but the spec never mentions a free trial. Using it would have made up a feature. The CTA is "Get started", and the example in the skill was corrected.
- **The `vercel.app` domain belonged to another site.** `site` was first set to `https://versalo-landing.vercel.app`, which already serves a different "Versalo" page, where `/og.png` returns 404. The canonical and `og:image` would have pointed at someone else's site, and the local tests could not catch it because they fetch the image by path only. Found by the `spec-reviewer` subagent; `site` now points at `versalo-landing-yemelyanov.vercel.app`, and the `verify-landing` skill now checks that the domain is ours and fetches `og:image` and the canonical URL exactly as the live page declares them.
- Smaller fixes from the same review: `required` on both inputs (with `novalidate`, so the page's own errors still show), the hero moved inside `<main>`, and the unused `astro preview` script removed.

**Known, left as is:** form errors are not announced to screen readers until focus reaches the field, and the success message is shown and focused at the same moment, so some screen readers may read it twice or not at all.
