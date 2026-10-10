---
name: Root app toolchain quirks
description: pnpm version mismatch hang, design-sandbox exclusion from root tooling, and running root builds safely.
---

Run root pnpm commands with `npm_config_manage_package_manager_versions=false`.

**Why:** package.json pins pnpm 10.34.3 but Nix provides 10.26.1; without the flag pnpm recursively tries to self-install the pinned version and exhausts resources. Script chains that call `pnpm` internally (e.g. `pnpm test` → `pnpm test:asset3d`) can also hang; run their parts directly.

**How to apply:** `pnpm install --frozen-lockfile` works with the flag and leaves the manifest/lockfile untouched.

The design sandbox in `artifacts/` is excluded from root tsconfig and eslint, with the user's approval. Root `next build` and `tsc` now pass in place. Root `eslint` still reports 1 error, from `.local/skills` templates: eslint 9 flat config ignores `.gitignore`. For production lint, use `eslint app components lib types scripts`.

**Why:** The sandbox has its own type errors and is not part of the app. The user approved excluding it rather than deleting, moving or fixing it.

**How to apply:** Keep the exclusions. Don't widen them to production directories.

Stop the dev workflow before running a root `next build`, then restart it afterwards.

**Why:** A build running alongside the dev server crashed the container (8 GB RAM), which also wiped `/tmp`. Keep baseline files you need, such as GLB hashes, outside `/tmp`, or compare against `git lfs ls-files -l`.

**How to apply:** Run the build in the background and check its log for the exit status.

Use the existing Node runtime for one-off verification during design-only work rather than invoking an unconfigured Python runtime.

**Why:** A Python verification command automatically added a Python module to `.replit`, despite no explicit installation request. This conflicts with the user's no-configuration-changes boundary.

**How to apply:** Check configured runtimes before choosing scripting tools. If a runtime is added automatically, remove that unintended module and confirm configuration is unchanged before delivery.

Route page modules (e.g. `app/journey/page.tsx`) must not import `next/font` or `.css`; put fonts/styles in that route's `layout.tsx`.

**Why:** node `tsx --test` suites import page modules directly; `next/font/google` throws "Playfair_Display is not a function" there and CSS imports fail to load.

**How to apply:** Expose fonts as CSS variables on a `display: contents` wrapper in the layout; the page renders only the scoped class.
