import fse from 'fs-extra';
import path from 'path';
import { describe, expect, test } from 'vitest';

const root = path.join(__dirname, '..');
const cssImport = path.join(root, 'index.css');
const cdn = path.join(root, 'toucan.css');

describe('CSS @import', () => {
  test('file exists', async () => {
    expect(await fse.pathExists(cssImport)).toBe(true);
  });

  test('is byte-identical to toucan.css', async () => {
    // index.css and toucan.css are the same build artifact --
    // `build:alias` is just `cp index.css toucan.css`. Asserting equality
    // here (rather than a second whole-file snapshot) avoids tracking the
    // same generated CSS twice; cdn.test.ts owns the real content snapshot.
    let [indexBuffer, cdnBuffer] = await Promise.all([fse.readFile(cssImport), fse.readFile(cdn)]);

    expect(indexBuffer.equals(cdnBuffer)).toBe(true);
  });
});
