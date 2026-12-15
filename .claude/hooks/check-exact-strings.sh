#!/usr/bin/env bash
# Stop hook: before Claude finishes a turn, make sure the strings the automated
# checker expects verbatim are still in the source (SPEC.md R1 and R7).
input="$(cat)"

# Don't loop forever: if this hook already blocked the stop once, let Claude stop.
if printf '%s' "$input" | grep -q '"stop_hook_active": *true'; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# Nothing to check until the page exists.
[ -f src/pages/index.astro ] || exit 0

missing=""
grep -rqF 'Sell in 30 languages by Friday' src \
  || missing="${missing}\n- Headline (R1) must be exactly: Sell in 30 languages by Friday"
grep -rqF 'window.dataLayer.push({event: "generate_lead", plan: "starter"})' src \
  || missing="${missing}\n- Analytics call (R7) must appear literally: window.dataLayer.push({event: \"generate_lead\", plan: \"starter\"})"

if [ -n "$missing" ]; then
  printf "Exact-string check failed:%b\nFix this before finishing.\n" "$missing" >&2
  exit 2
fi
exit 0
