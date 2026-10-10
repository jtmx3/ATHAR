---
name: Preview hydration in dev
description: Why the Next.js app can render but not be interactive in the Replit preview, and the approved dev-only fix.
---

Next.js 16 `next dev` blocks cross-origin dev resources (`/_next/hmr` returns 502, logged as "Blocked cross-origin request"). Without them, pages on the Replit dev domain render but never hydrate, so clicks do nothing. Localhost is unaffected.

The user approved a minimal dev-only fix: `allowedDevOrigins` in next.config.ts, read from `REPLIT_DEV_DOMAIN`. next.config.ts is otherwise protected; don't change anything else in it without approval.

**Why:** Every route (Home included) was non-interactive in Preview until this was added.

A Preview tab loaded before a dev-server config change/restart keeps the old non-hydrated page (looks normal, buttons dead) until reloaded. Server logs from the user's pane show a `__replco/static/devtools/injected.js` source, which helps tell their requests apart from test traffic.

**How to apply:** If Preview stops responding to clicks again, ask for a Preview reload first; check the workflow log for "Blocked cross-origin" before debugging page code. External port 5000 serves the app; port 80 serves the mockup sandbox. Interactions can be checked with a local headless Chromium via playwright-core installed in /tmp, against either localhost or the dev domain at port 5000.
