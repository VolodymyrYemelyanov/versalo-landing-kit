---
name: versalo-design
description: Design system and layout rules for the Versalo landing page - colour tokens, typography, spacing, hero storefront preview, benefits, pricing and signup layout, OG image style. Use before creating or changing anything visual on the page (layout, colours, CSS, illustration, section order, OG artwork), including small live tweaks.
---

# Versalo design system

Audience: Shopify merchants and small business owners. Look: modern, premium e-commerce SaaS. Warm, calm, trustworthy, with generous whitespace and a clear hierarchy.

## Tokens

Define these once as CSS custom properties in `src/layouts/Base.astro` (`:root`) and use only the tokens in components. No raw hex values in components.

```css
:root {
  /* Brand palette */
  --color-bg: #FAF9F4;           /* warm ivory: page background */
  --color-text: #112C25;         /* dark forest: headings and body text */
  --color-primary: #096247;      /* emerald: primary CTA background, links, focus ring */
  --color-primary-hover: #074E39;
  --color-accent: #D4F68A;       /* light lime: highlights only, see the rules below */
  --color-card: #FFFFFF;         /* cards, pricing, form, storefront preview */
  --color-border: #DDE5DE;       /* decorative card borders and dividers */

  /* Helpers derived from the palette for accessibility */
  --color-text-muted: #4A5E56;   /* secondary text: 6.6:1 on ivory */
  --color-input-border: #6F827A; /* input borders: 4.1:1 on white (WCAG needs 3:1 for controls) */
  --color-error: #B42318;        /* error text: 6.6:1 on white */

  /* Type */
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;

  /* Shape and layout */
  --radius-sm: 12px;             /* inputs, buttons, small chips */
  --radius-lg: 20px;             /* cards, pricing card, storefront preview */
  --content-max: 1160px;         /* within the 1120-1200 px range */
  --gutter: 20px;                /* side padding on phones; 32px from 768 px */
  --space-section: clamp(56px, 10vw, 112px);
}
```

## Contrast rules (measured, WCAG 2.2)

| Pair | Ratio | Use |
|---|---|---|
| text `#112C25` on ivory / white | 14.1 / 14.9 | all text |
| white on emerald `#096247` | 7.4 | primary buttons |
| emerald on ivory | 7.0 | links, focus ring |
| text on lime `#D4F68A` | 12.3 | badges, highlights |
| lime on ivory | **1.15** | never for text, icons that carry meaning, borders or focus |
| border `#DDE5DE` on ivory / white | **1.2 / 1.3** | decoration only, never as the only border of an input |

- Lime is a background behind dark text (a badge such as "Starter", a highlight behind a word) or a purely decorative shape. Nothing on ivory or white is ever drawn in lime alone.
- Focus: `outline: 3px solid var(--color-primary); outline-offset: 3px;` on every interactive element, via `:focus-visible`. Don't remove outlines.
- Inputs: white background, `1.5px solid var(--color-input-border)`, `font-size: 16px` or more (prevents iOS zoom; a test checks it), at least 48px tall.
- Error state: `--color-error` text under the field, plus `border-color: var(--color-error)` on the input. Colour is never the only signal: the error message is always text.

## Typography

- System font stack only (no web fonts: performance budget).
- `h1`: `clamp(2.4rem, 9vw, 4.25rem)`, weight 800, `line-height: 1.02`, `letter-spacing: -0.03em`, `text-wrap: balance`. At 390 px it must wrap onto 2-3 lines without overflowing.
- Body: 17-18px, `line-height: 1.55`, max 60-65 characters per line.
- Section headings (`h2`): `clamp(1.75rem, 5vw, 2.5rem)`, weight 750. Benefit headings (`h3`): about 1.25rem.

## Layout

- Container: `max-width: var(--content-max); margin-inline: auto; padding-inline: var(--gutter);`.
- Mobile first. Breakpoints at 768px and 1024px. Nothing may be wider than the screen at 390px (a test checks this, also with errors shown).

### Hero

- Desktop (1024px and up): two columns, about 55/45. Left: the exact headline, one supporting sentence, and one primary CTA `<a class="button" href="#signup">` (for example "Start your free trial"). Right: the storefront preview.
- Mobile: headline, sentence and CTA first; the preview below them. The CTA is visible without scrolling at 390x844.
- The headline text is the LCP element: render it as plain text, with no animation and no hidden-then-shown effect.

### Storefront preview (hero illustration)

- Built from HTML, CSS and a small inline SVG product drawing (a linen shirt). No raster images.
- Show the same product card twice, side by side on desktop and stacked or overlapped on mobile:
  - `EN`: "Linen shirt", "$48", a mock "Add to cart" label;
  - `FR`: "Chemise en lin", "48 $", a mock "Ajouter au panier" label, with `lang="fr"` on that card.
- It is a picture, not a UI: wrap it in `<figure>` with a short `<figcaption>` (it can be visually hidden), e.g. "The same product page in English and French". The mock buttons are `<span>`s styled like buttons: no `<button>`, no links, no hover effects, no JavaScript.
- A small lime language chip ("EN" / "FR") with dark text is a good use of the accent.

### Benefits

- Exactly three blocks (`data-testid="benefit"`), each: a consistent custom inline SVG icon (same stroke width, 24-32px, `aria-hidden="true"`), a short `h3`, one or two specific sentences.
- 1 column on phones, 3 columns from 1024px. White cards on ivory, `--radius-lg`, `1px solid var(--color-border)`.
- Copy is about merchant outcomes (more international sales, less manual work, consistent store experience), with no invented numbers and no features the spec doesn't mention.

### Pricing and signup

- One section `<section id="signup">` holds both the pricing card and the form; the hero CTA links to it.
- Desktop: pricing card and form side by side. Mobile: pricing card directly above the form.
- Pricing card (`data-testid="pricing-card"`): plan name "Starter", price `$19/month` large and immediately visible, three or four short included items that match the product description (30 languages, one-click translation, for Shopify stores). No fake discounts or crossed-out prices.
- The form stays simple: two fields, one button, a short reassurance line under the button if needed. Error messages directly under each field; reserve their space (`min-height`) so errors don't shift the layout.

### Footer

- One line: "Versalo is a fictional product made for a work sample." plus the year. No fake legal links.

## OG image

`scripts/og-template.html` uses the same tokens: ivory background, forest text, the exact headline, the "Versalo" wordmark, a lime accent shape and a small version of the EN/FR product cards. Then run `npm run og`.

## Avoid

- Generic purple or blue gradients, glassmorphism, decorative floating cards with no meaning, emoji icons.
- Animations beyond a subtle hover on the real CTA. Respect `prefers-reduced-motion`.
- Fake testimonials, ratings, customer logos, statistics or partner badges; any claim of being an official Shopify app.
- Generic AI marketing phrases ("unlock", "seamless", "revolutionize", "game-changer", "supercharge", "elevate").
