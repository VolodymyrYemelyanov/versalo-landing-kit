# Versalo landing page: requirements

Versalo is a fictional product that translates Shopify stores into 30 languages in one click.
Audience: Shopify store owners. One page only.

Every requirement has an ID. Tests, commits and reviews refer to these IDs.
An automated system opens the deployed page and checks it, so the wording marked "exact" must match character for character.

| ID  | Requirement | How it is checked |
|-----|-------------|-------------------|
| R1  | The `<h1>` text is exactly `Sell in 30 languages by Friday` (no trailing period, no `<br>`, no extra words). | `tests/landing.spec.ts` |
| R2  | Three benefit blocks with our own copy, written for Shopify store owners. | test (count = 3) + copy review |
| R3  | A pricing card: plan name `Starter`, price `$19/month`. | test |
| R4  | A signup form with `name` and `email` fields. | test |
| R5  | An empty name shows an error next to the name field; an invalid email shows an error next to the email field. Errors are custom (not browser tooltips). | test |
| R6  | A valid form shows a success message without reloading the page. | test (a marker on `window` survives the submit) |
| R7  | On a successful signup, and only then, the page runs exactly: `window.dataLayer.push({event: "generate_lead", plan: "starter"})`. Exactly once per signup; never on an invalid submit. | test + Stop hook (literal is present in `src/`) |
| R8  | `<title>`, `<meta name="description">`, `og:title`, `og:description`, `og:image`, `<link rel="canonical">`. Canonical and `og:image` are absolute `https://` URLs; the image is 1200x630 PNG and loads. | test + check on the live URL |
| R9  | Works at 390 px width with no horizontal scrolling. | test at 390x844 |
| R10 | Mobile PageSpeed performance score of 90 or more on https://pagespeed.web.dev. | Lighthouse locally + PageSpeed on the live URL |
| R11 | Published on a free host (Vercel), code in a public GitHub repository. The page stays online. | manual |
