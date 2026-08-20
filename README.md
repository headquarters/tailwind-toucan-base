# @crowdstrike/tailwind-toucan-base

A Tailwind CSS theme that provides the base styles for CrowdStrike's Toucan design system.

## Usage

```bash
yarn add @crowdstrike/tailwind-toucan-base
#
npm install @crowdstrike/tailwind-toucan-base
#
pnpm add @crowdstrike/tailwind-toucan-base
```

### Tailwind (v4+)

_Note_: as of v6, this package requires [Tailwind CSS v4](https://tailwindcss.com/blog/tailwindcss-v4) or later, and is CSS-first rather than a JS preset. If you're on Tailwind v3, use the [`@crowdstrike/tailwind-toucan-base` v5.x line](https://github.com/CrowdStrike/tailwind-toucan-base/tree/v5) instead.

Import the theme ahead of your own source files, in your app's own CSS entrypoint:

```css
/* app.css */
@import "tailwindcss";
@import "@crowdstrike/tailwind-toucan-base/theme";
```

Tailwind then scans your app's own markup and generates exactly the utilities you use (`bg-surface-base`, `type-md`, `hover:bg-primary-hover`, ...) against the Toucan design tokens and component classes -- no safelist required, since your build has real source files to scan.

### CSS `@import`

If your packager supports importing styles directly from an npm package, a prebuilt Toucan stylesheet is also available:

```css
@import "@crowdstrike/tailwind-toucan-base";
```

This prebuilt CSS is intentionally scoped to theme variables (the `--*` custom properties, `.theme-dark`/`.theme-light`/`.theme-mezzanine`) plus Toucan's component classes (`.type-*`, `.interactive-*`, `.focusable`, `.textbox`, `.textarea`, `.clamp-*`) -- it does **not** include general Tailwind utilities like `bg-*`, `text-*`, `p-*`, or `flex`. There's no markup for a no-build-step CDN artifact to scan, so (unlike the old v3 preset's approach of shipping every utility × every variant) nothing is pre-generated speculatively. If you need utility classes and don't have your own Tailwind build, use the `./theme` import above instead.

### CDN Usage

Many JS CDNs scrape NPM and automatically serve and cache assets
deployed to NPM.

Here as an example with JSDelivr
```
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@crowdstrike/tailwind-toucan-base/toucan.css">
```

## Previewing locally

```bash
pnpm start
```
which builds everything and serves `./dist` (a copy of `manual-test.html`, alongside the built `toucan.css`) at `http://localhost:8080`. `manual-test.html` can also be opened directly after `pnpm build`, without a server.

Note that changes to `src` or `build` scripts will require re-running `pnpm start`.

## Importing colors and shadows from Figma

This addon provides the ability to pull our palette information directly from Figma files and store them in
`themes.json` which is used by the Tailwind configuration to set up our CSS.

To import the colors run:

```bash
FIGMA_TOKEN=some-key \
LIGHT_ID=fileId \
DARK_ID=fileId \
MEZZANINE_ID=fileId \
  pnpm run figma:export-styles
```

- `FIGMA_TOKEN` here is figma [Personal Access Token](https://www.figma.com/developers/api#access-tokens).
- `LIGHT_ID`, `DARK_ID`, and `MEZZANINE_ID` are `fileId`s that can be obtained from the URL of the figma project containing the color tokens.

...and commit the changes to `themes.json`.

If you see any errors reported then you _may_ need to ensure that the Figma file is set up correctly (and e.g.
there are corresponding colors across each of the palettes).

If there are resulting changes to the output, you'll need to update the test snapshots.
That can be done via `pnpm exec vitest --update`
