---
name: Headless 3D verification limits
description: Why real Petra GLBs can't be render-tested in the container's headless Chromium, and how to verify the 3D UI anyway.
---

Headless Chromium (SwiftShader) in this container crashes the page ("Target crashed") ~30–40 s after two or more real Petra GLBs (61–130 MB) finish loading. The GPU process climbs to ~1.9 GB. The baseline HEAD code crashes the same way, so this is not a regression signal.

**Why:** Software WebGL plus very large meshopt GLBs exceed what the container can hold in memory. Playwright `route.continue()` on these GLBs also stalls, so don't intercept them just to let them through.

**How to apply:** Verify 3D UI flows with `page.route("**/*.glb", r => r.abort())`. This also exercises the honest fallback path. Leave visual review of the real landmark models to the user's real browser. To compare against baseline, `git archive HEAD` into /tmp, symlink node_modules/public, and run `next dev --webpack` as a background task. Turbopack rejects node_modules symlinked from outside the project root.
