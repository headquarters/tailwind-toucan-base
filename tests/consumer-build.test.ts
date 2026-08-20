import { execa } from 'execa';
import fse from 'fs-extra';
import os from 'os';
import path from 'path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

// This is the scenario the whole v4 migration is actually for: an app with
// its own Tailwind v4 build that imports the Toucan theme and scans its own
// markup, rather than consuming a prebuilt CSS dump. Nothing else in this
// suite exercises that path -- output.test.ts checks the prebuilt
// toucan.css artifact, which deliberately does NOT generate utilities
// (`source(none)`, see build/input.css).
//
// This builds a real fixture through the real `tailwindcss` CLI (the same
// tool an app's own build would use), run from tests/ so
// "@crowdstrike/tailwind-toucan-base/theme" resolves through the actual
// pnpm workspace link -- not a hand-rolled stand-in for Tailwind's module
// resolution.
const testsRoot = path.join(__dirname, '..');
const fixture = path.join(__dirname, '__fixtures__', 'consumer-build');
const outFile = path.join(os.tmpdir(), `toucan-consumer-build-${process.pid}.css`);

let css: string;

describe('a consumer app building its own Tailwind v4 CSS', () => {
  beforeAll(async () => {
    await execa(
      'pnpm',
      [
        'exec',
        'tailwindcss',
        '-i',
        path.relative(testsRoot, path.join(fixture, 'app.css')),
        '-o',
        outFile,
      ],
      { cwd: testsRoot, preferLocal: true }
    );

    css = (await fse.readFile(outFile)).toString();
  });

  afterAll(async () => {
    await fse.remove(outFile);
  });

  test('generates only the utilities the fixture markup actually uses', () => {
    expect(css).toMatch(/\.bg-ground-floor\s*\{/);
    expect(css).toMatch(/\.hover\\:bg-primary-hover:hover\s*\{/);
    expect(css).toMatch(/\.type-md\s*\{/);
  });

  test('color utilities resolve against the runtime theme var (proves @theme inline)', () => {
    expect(css).toMatch(/\.bg-ground-floor\s*\{\s*background-color:\s*var\(--ground-floor\)/);
    expect(css).not.toContain('var(--color-ground-floor)');
  });

  test('z-index custom utilities do not self-reference', () => {
    // The landmine this package specifically routes around: `--z-index-*`
    // IS a real v4 theme namespace, so mapping zIndex names through
    // `@theme` (instead of `@utility`, as src/utilities.css does) produces
    // `--z-index-tooltip: var(--z-index-tooltip)` -- a self-referential
    // custom property, invalid at computed-value time, which silently
    // drops every `z-*` declaration with no build error.
    expect(css).toMatch(/\.z-tooltip\s*\{\s*z-index:\s*var\(--z-index-tooltip\)/);
    expect(css).not.toMatch(/--z-index-tooltip:\s*var\(--z-index-tooltip\)/);
  });
});
