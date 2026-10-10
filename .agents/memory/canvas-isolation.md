---
name: Canvas prototype isolation
description: Non-obvious setup constraints for design prototypes alongside this imported application.
---

Do not assume an imported workspace has a usable or registered mockup sandbox merely because a sandbox directory or dependency links exist. Verify registration and the actual preview source before relying on it.

**Why:** The imported environment contained partial sandbox remnants without usable source or registration, so directory existence alone was misleading.

**How to apply:** Establish a real isolated design preview service through the artifact flow, keeping the existing application untouched.

Keep prototype dependencies and build configuration local to the sandbox rather than inheriting the imported application's configuration.

**Why:** Parent-level PostCSS discovery and package-manager version selection affected the supposedly isolated preview environment.

**How to apply:** Treat parent configuration inheritance as a possible cause of sandbox-only failures; solve isolation within the prototype environment, not by changing the application.

A cold sandbox preview can produce an all-white screenshot without a browser error while newly discovered components are loading.

**Why:** This occurred for the extracted planner and several color variants; subsequent captures of the unchanged, warmed previews rendered correctly.

**How to apply:** After component discovery, inspect logs and recheck a blank capture once before changing correct component code or configuration.
