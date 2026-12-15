# Kickoff: how this page is built with Claude Code

The prompts used to build the page, in order. Each step ends with green tests and a commit.

## 0. One-time setup (human, in the terminal)

```bash
npm install
npx playwright install chromium
git init -b main && git add -A && git commit -m "chore: project setup, spec, tests and Claude Code config"
claude
```

In Claude Code: `/mcp` should list `playwright` (approve it when asked), and `/agents` should list `spec-reviewer`.

## 1. Plan (Plan mode: Shift+Tab until "plan mode")

> Read CLAUDE.md, SPEC.md and tests/landing.spec.ts. Propose the component structure, the copy for the hero, the three benefits and the pricing card (for Shopify store owners, no invented statistics), and the colour palette. Don't write code yet. List any requirement you think is ambiguous.

Review the plan, change what you don't like, then accept it.

## 2. Build

> Build the page according to the plan. Start with Base.astro (head tags), then the sections, then SignupForm.astro with the inline script. Restyle scripts/og-template.html to match and run `npm run og`. Run `npm test` and fix the page until every test passes. Don't change the tests.

## 3. Look and review

> Start `npm run serve` in the background and open the page with the Playwright MCP at 390x844 and 1280x800. Show me screenshots, then try the form: empty, "abc" as email, valid. Stop the server afterwards.

> Use the spec-reviewer subagent to review the project. Then fix every FAIL and every high-severity finding, and tell me what you changed and why.

Read the diff yourself (`git diff`) before committing: especially the inline script and the `<head>`.

## 4. Lighthouse

> Run the verify-landing skill up to step 4 and fix anything that keeps the mobile performance score below 0.95.

## 5. Publish

1. Create a **public** GitHub repo `versalo-landing` (on github.com, or `gh repo create versalo-landing --public --source . --push`).
2. On vercel.com: Add New, then Project, import the repo; Vercel detects Astro. Deploy.
3. If the production URL is not `https://versalo-landing.vercel.app`, update `site` in `astro.config.mjs`, commit and push (Vercel redeploys on every push to `main`).

> Run the verify-landing skill step 5 on the production URL, then write README.md (live URL, how to run, how each requirement was verified, the PageSpeed score with date, AI usage), commit and push.

Then check the live URL yourself on https://pagespeed.web.dev (Mobile) and on your phone.
