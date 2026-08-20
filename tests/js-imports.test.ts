import fse from 'fs-extra';
import path from 'path';
import { describe, expect, test } from 'vitest';

const root = path.join(__dirname, '..');

describe('CSS exports resolve to real files', () => {
  // "." and "./theme" are CSS, not JS -- `import()`-ing them isn't
  // meaningful (there's no module shape to assert on), so these just
  // confirm the exports map in package.json points at files that exist
  // and were actually built, rather than importability.
  test('.', async () => {
    expect(await fse.pathExists(path.join(root, 'index.css'))).toBe(true);
  });

  test('./theme', async () => {
    expect(await fse.pathExists(path.join(root, 'src', 'toucan.css'))).toBe(true);
  });
});

describe('JS Imports', () => {
  describe('declared exports can be imported', () => {
    test('./themes', async () => {
      let result = await import('@crowdstrike/tailwind-toucan-base/themes');

      expect(result?.themes?.dark).toBeTruthy();
    });

    test('./themes.json', async () => {
      let result = await import('@crowdstrike/tailwind-toucan-base/themes.json');

      expect(result?.themes?.dark).toBeTruthy();
    });

    test('./theme-data', async () => {
      // This file is auto-generated, and may not exist when linting
      //eslint-disable-next-line n/no-missing-import
      let result = await import('@crowdstrike/tailwind-toucan-base/theme-data');

      expect(result?.default.themes?.dark).toBeTruthy();
    });
  });
});
