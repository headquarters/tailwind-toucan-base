---
"@crowdstrike/tailwind-toucan-base": major
---

Migrate to Tailwind CSS v4. This package is now CSS-first instead of a Tailwind v3 JS preset.

**Breaking changes:**

- The JS preset export (`presets: [require('@crowdstrike/tailwind-toucan-base')]`) is removed. Apps running their own Tailwind v4 build should instead `@import "@crowdstrike/tailwind-toucan-base/theme";` after `@import "tailwindcss";` in their CSS entrypoint. This is the primary supported path going forward -- Tailwind generates exactly the utilities your app's own markup uses, with no safelist involved.
- The prebuilt `@import "@crowdstrike/tailwind-toucan-base"` / CDN `toucan.css` stylesheet is now scoped to theme variables and Toucan's component classes (`.type-*`, `.interactive-*`, `.focusable`, `.textbox`, `.textarea`, `.clamp-*`) only. It no longer includes general Tailwind utilities (`bg-*`, `text-*`, `p-*`, `flex`, etc.) -- Tailwind v4 has no catch-all safelist equivalent to the one this shipped previously (every utility × 14 variants). Consumers relying on utility classes from the prebuilt file should switch to the `./theme` import and their own build.
- `bg-opacity-*` is gone (removed upstream in v4); use the color-opacity modifier instead (e.g. `bg-basement/50`).
- `outline-none` now means `outline-style: none` literally; the old `.focusable`/`.focusable-outer` focus-hiding behavior is what v4 calls `outline-hidden`. Toucan's own component classes have been updated accordingly -- this only matters if you used `outline-none` directly.
- Requires Tailwind CSS v4 (`^4.3.3`) as a peer in your own build. Tailwind v3 consumers should stay on the `5.x` release line.

**Not breaking**, but worth knowing:

- `.clamp-1`..`.clamp-10` are unchanged and still distinct from Tailwind v4's own built-in `line-clamp-*` utility.
- `--space-*` custom properties are unchanged in name and value, but are now generated from an explicit scale rather than Tailwind's own config object (v4's spacing scale is dynamic/unbounded, so there's nothing to introspect at build time anymore).
- The local preview (`pnpm start`) no longer uses `tailwind-config-viewer` (it has no Tailwind v4 support); it now serves `manual-test.html` directly.
