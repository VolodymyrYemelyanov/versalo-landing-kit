# Versalo landing page

A one-page marketing landing page for Versalo, a fictional app that translates Shopify stores into 30 languages in one click.
It is a work sample for a hiring process: an automated checker and a human reviewer will open the live page and this repository.
All requirements are in `SPEC.md` (IDs R1 to R11). Read it before changing anything.

## Stack

- Astro (static output), plain CSS, one small inline vanilla JS script. No UI framework, no Tailwind, no component libraries.
- Hosted on Vercel (free Hobby plan), deployed automatically from the `main` branch of the public GitHub repo.
- Playwright for tests, Lighthouse for performance.

## Commands

- `npm run dev`: dev server on http://localhost:4321
- `npm run build`: static build into `dist/`
- `npm run serve`: serve the built `dist/` on http://127.0.0.1:4322 (`scripts/serve-dist.mjs`). Keep this separate from the dev server. Don't use `astro preview`: recent Astro versions move it to the background when an AI agent runs it, so tools waiting on it fail.
- `npm test`: build, then run the Playwright tests (Playwright starts `npm run serve` itself, or reuses one that is already running)
- `npm run lighthouse`: mobile Lighthouse on http://127.0.0.1:4322 (start `npm run serve` in the background first, stop it afterwards)
- `npm run og`: regenerate `public/og.png` (1200x630) from `scripts/og-template.html`

## Structure

- `src/pages/index.astro`: the only page. Compose the sections here.
- `src/layouts/Base.astro`: `<html>`, `<head>` with all SEO and Open Graph tags, and the design tokens in `:root`.
- `src/components/`: `Hero.astro` (owns the page's only `<h1>`), `Benefits.astro`, `Pricing.astro`, `SignupForm.astro`, `Footer.astro`.
- `public/og.png`, `public/favicon.svg` (linked with `<link rel="icon">`; the tests fail on any 404 in the console).
- `tests/landing.spec.ts`: one or more tests per requirement ID. It already exists and defines the markup contract below. Change a test only if it contradicts `SPEC.md`, and say so.

## Markup contract used by the tests

- Exactly one `<h1>` on the page.
- Each benefit block has `data-testid="benefit"` and one `<h3>` (or `<h2>`) plus a sentence of copy.
- The pricing card has `data-testid="pricing-card"` and contains `Starter` and `$19/month`.
- `<section id="signup">` holds the pricing card and the form. The hero CTA is `<a href="#signup">`.
- Form ids: `#signup-form`, `#name`, `#email`, `#name-error`, `#email-error`, `#signup-success`, and one `[type="submit"]` button in the form. No other `<button>` elements on the page.

## Exact strings (never rephrase, never reformat)

- Headline: `Sell in 30 languages by Friday`
- Analytics call, written literally in the source exactly like this:
  `window.dataLayer.push({event: "generate_lead", plan: "starter"})`
- Do not run Prettier or any formatter on the file that contains this line: it would add spaces inside the braces.
- A Stop hook (`.claude/hooks/check-exact-strings.sh`) checks both strings at the end of every turn.

## Rules for the signup form (R4 to R7)

- `<form id="signup-form" method="post" novalidate>`: `novalidate` so our own errors show, not browser tooltips; `method="post"` so the email never ends up in a URL if JS fails.
- Inputs `#name` (`name="name"`, `autocomplete="name"`) and `#email` (`type="email"`, `name="email"`, `autocomplete="email"`, `inputmode="email"`), each with a visible `<label>`.
- Error elements `#name-error` and `#email-error` sit directly under their input. They are empty when there is no error, and the input gets `aria-invalid="true"` and `aria-describedby` pointing at its error.
- Validation: name is required after trimming. Email must match `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` after trimming.
- On submit: `event.preventDefault()`. If invalid, show the errors, focus the first invalid field, and do not push to `dataLayer`.
- If valid: replace the form with `#signup-success` (`role="status"`), then push to `dataLayer` once. A second submit must be impossible.
- The script is `<script is:inline>` so Astro does not rewrite the analytics literal. It starts with `window.dataLayer = window.dataLayer || [];`.
- There is no backend: the spec asks only for a success message. Say so in the README and explain what production would do (POST to an API, server-side validation, rate limiting).

## SEO and sharing (R8)

- `site` in `astro.config.mjs` is the production URL. Canonical and `og:image` are built from it with `new URL(path, Astro.site)`, so they are absolute.
- Title of 60 characters or fewer; meta description of 160 characters or fewer.
- Also add `og:type`, `og:url`, `twitter:card="summary_large_image"`, `og:image:width` and `og:image:height`, `<html lang="en">`, a viewport meta and a favicon.

## Performance budget (R9, R10): target 95 or more, 90 is the hard limit

- No web fonts (system font stack). No third-party scripts: no GTM, no analytics library. `dataLayer` is a plain array here.
- No raster images on the page. Icons and the hero illustration are small inline SVG plus HTML/CSS. `og.png` is only for social previews.
- CSS is inlined (`build.inlineStylesheets: "always"`). JS is one inline script, under 2 KB.
- Mobile first: test at 390 px. Use `max-width: 100%`, `min-width: 0` on grid children, `overflow-wrap: anywhere` for long words; never use fixed widths over 390 px.
- No layout shift: anything that appears later (errors, the success message) reserves space or appears below the fold.

## Copy

- Audience: Shopify store owners who want international sales without hiring translators.
- Short, concrete, benefit first. No fake testimonials, no made-up customer logos, no invented statistics, no features beyond what SPEC.md describes.
- Versalo is fictional, so don't claim affiliation with Shopify ("for Shopify stores" is fine, "official Shopify partner" is not).

## Design

Before creating or changing anything visual (CSS, layout, colours, the hero illustration, section order, the OG image), use the `versalo-design` skill. It holds the design tokens, the contrast rules and the layout of every section. Use its CSS custom properties; don't add raw hex colours in components.

## Workflow

1. Before writing code, re-read `SPEC.md`. For a new requirement, add or update a test first.
2. After implementation changes run `npm test`. Resolve failures before committing the page. For setup-only changes before `src/` exists, check the configuration and report the page as pending.
3. Before handing off for release, run the `verify-landing` skill in local mode, then ask the `spec-reviewer` subagent to review the result. After Volodymyr deploys, run the skill in live mode.
4. Commits are small, in English, and mention requirement IDs, e.g. `feat(form): inline validation errors (R5)`.
5. Never commit `.env` or secrets (this project needs none).
6. Keep `README.md` up to date with: the live URL, how to run it, how each requirement was verified, the PageSpeed score with its date, and an "AI usage" section (what Claude Code generated, what was checked by hand, what was changed after review).

## Use the Playwright MCP to look at the page yourself

After visual changes, start `npm run serve` in the background and open http://127.0.0.1:4322 with the Playwright MCP at 390x844 and at 1280x800, take screenshots, and check the form by hand: empty submit, invalid email, valid submit. Do this as well as the tests, not instead of them. Stop the server afterwards.

## Git workflow and permissions

These rules are also enforced by a PreToolUse hook (`.claude/hooks/guard-main.mjs`) and by a ruleset on `main` in GitHub. If the hook blocks a command, don't look for a way around it: stop and ask.

- The main branch is protected and managed only by Volodymyr.
- Never commit directly to main, never push to main, never merge into main or merge pull requests.
- Always check the current branch (`git branch --show-current`) before modifying files. If it is main, stop and ask for a working branch.
- Work only on an approved feature or fix branch.
- Keep changes local by default.
- Before EVERY push, show:
  - the current branch;
  - the target remote and branch;
  - the commits to be pushed (`git log --oneline @{u}..` or, for a new branch, `git log --oneline main..`);
  - a summary of the changes;
  - the test results.
- Wait for explicit, one-time approval before each push. A previous approval does not authorize future pushes, and approval to commit does not imply approval to push.
- Never force push, delete remote branches or push tags.
- Never bypass these restrictions through scripts, aliases, GitHub CLI, MCP tools or APIs.
- Production deployments and merges are handled by Volodymyr.
