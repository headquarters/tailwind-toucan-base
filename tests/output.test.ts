import fse from 'fs-extra';
import path from 'path';
import { describe, expect, test } from 'vitest';

const root = path.join(__dirname, '..');
const cdn = path.join(root, 'toucan.css');

// These guard against a class of failure that's specific to how this
// package's CSS is generated: a malformed `@theme`/`@source inline()`
// entry, or a theme value that isn't `@theme inline`, doesn't error --
// it just silently produces fewer classes, or classes that resolve
// against the wrong custom property. A whole-file snapshot alone wouldn't
// necessarily catch a regression here (a shrunken diff can look like an
// intentional change), so these assert specific, meaningful content.
describe('built CSS output', () => {
  test('each theme selector defines its own custom properties', async () => {
    let css = (await fse.readFile(cdn)).toString();

    // .theme-light .theme-mezzanine is a compound descendant selector, not
    // a standalone class -- confirms themes.json's cssSelector values made
    // it through the generator untouched. Mezzanine is a partial override
    // (42 of the 79 colors -- the rest cascade from the ancestor
    // .theme-light), so it's checked against a color it actually defines
    // rather than "basement", which dark/light both redefine but mezzanine
    // deliberately doesn't.
    expect(css).toMatch(/\.theme-dark\{[^}]*--basement:/);
    expect(css).toMatch(/\.theme-light\{[^}]*--basement:/);
    expect(css).toMatch(/\.theme-light \.theme-mezzanine\{[^}]*--critical:/);
  });

  test('theme colors resolve against the runtime var, not the theme namespace', async () => {
    let css = (await fse.readFile(cdn)).toString();

    // The whole point of `@theme inline`: component classes must reference
    // var(--ground-floor) (set per-theme by the selectors above), not
    // var(--color-ground-floor) (which would only ever be set at :root).
    // Getting this backwards breaks theme switching silently -- the CSS
    // still builds fine either way.
    expect(css).toContain('--tw-ring-color:var(--ground-floor)');
    expect(css).not.toContain('var(--color-ground-floor)');
  });

  test('escaped-dot color names survive generation', async () => {
    let css = (await fse.readFile(cdn)).toString();

    expect(css).toMatch(/--overlay-0\\\.5:/);
  });

  test('component classes are present', async () => {
    let css = (await fse.readFile(cdn)).toString();

    for (let selector of [
      '.type-md',
      '.type-4xl',
      '.geometric-precision-text',
      '.interactive-primary',
      '.interactive-disabled',
      '.focusable',
      '.focusable-outer',
      '.clamp-1',
      '.clamp-10',
      '.textbox',
      '.textarea',
    ]) {
      expect(css, `expected ${selector} to be present`).toContain(`${selector}{`);
    }
  });

  test('public :root custom properties are present', async () => {
    let css = (await fse.readFile(cdn)).toString();

    // --space-* : @theme static forces emission regardless of utility
    // usage, since consumers read these directly (var(--space-2)), not
    // just through generated space-x/space-y utilities.
    expect(css).toMatch(/--space-2:/);
    expect(css).toMatch(/--space-0\\\.5:/);
    // Falcon layout vars, ported verbatim from the old variables.js plugin.
    expect(css).toMatch(/--side-nav-width-collapsed:122px/);
    // Minification normalizes 125ms -> .125s (equivalent value) -- match on
    // the property existing, not its exact serialized form.
    expect(css).toMatch(/--default-animation-duration:/);
  });

  test('stays a small, targeted artifact', async () => {
    // This build is intentionally scoped to theme variables + component
    // classes, not a full utility dump (that's what the "./theme" export +
    // a consumer's own Tailwind build is for). The v3 equivalent was
    // 9.2MB; regressing back toward that size would mean the CDN build
    // picked up a safelist or a content scan it shouldn't have.
    let { size } = await fse.stat(cdn);

    expect(size).toBeLessThan(200_000);
  });
});
