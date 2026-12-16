# Kickoff: how this page is built with Claude Code

The prompts used to build the page, in order. Each step ends with green tests and a commit.

## 0. One-time setup (human, in the terminal)

```bash
# First time only, if the folder is not a git repo yet: put the kit on main.
#   git init -b main && git add -A && git commit -m "chore: project setup, spec, tests and Claude Code config"
git status --short --branch
# From a clean main, create a work branch once. On later runs: git switch feat/landing
git switch -c feat/landing
npm ci
npx playwright install chromium
claude
```

In Claude Code: `/mcp` should list `playwright` (approve it when asked), and `/agents` should list `spec-reviewer`.

## 1. Plan (Plan mode: Shift+Tab until "plan mode")

> Read CLAUDE.md, SPEC.md and tests/landing.spec.ts, and use the versalo-design skill. Propose the component structure, the copy for the hero, the three benefits and the pricing card (for Shopify store owners, no invented statistics), and the colour palette. Don't write code yet. List any requirement you think is ambiguous.

Review the plan, change what you don't like, then accept it.

## 2. Build

> Build the page according to the plan. Start with Base.astro (head tags), then the sections, then SignupForm.astro with the inline script. Restyle scripts/og-template.html to match and run `npm run og`. Run `npm test` and fix the page until every test passes. Don't change the tests.

## 3. Look and review

> After building, start `npm run serve` and open http://127.0.0.1:4322/ with the Playwright MCP at 390x844 and 1280x800. Show me screenshots, then try the form: empty, "abc" as email, valid. Stop the server afterwards.

> Use the spec-reviewer subagent to review the project. Then fix every FAIL and every high-severity finding, and tell me what you changed and why.

Read the diff yourself (`git diff`) before committing: especially the inline script and the `<head>`.

## 4. Lighthouse

> Run the verify-landing skill up to step 4 and fix anything that keeps the mobile performance score below 0.95.

## 5. Release handoff

1. Show the changes, tests and remaining manual checks. Follow the Git rules in CLAUDE.md. Pause for separate approval of every working-branch push.
2. The owner reviews the repository and history before making it public, merges to main and sets up the Vercel production deployment.
3. Compare the real production URL with `site` in astro.config.mjs. If needed, prepare a work-branch correction and repeat the handoff.
4. After the owner confirms the production URL, run verify-landing in live mode. Report measured results. Prepare README changes on a work branch for owner review.
