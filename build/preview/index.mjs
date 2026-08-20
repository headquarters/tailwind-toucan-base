import fse from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..', '..');
const targetDir = path.join(root, 'dist');

// The previous implementation of this script shelled out to
// `tailwind-config-viewer` to render an interactive config explorer. That
// tool has no Tailwind v4 support -- its peerDependencies cap at v3, it
// bundles tailwindcss@3.4.19 directly, and it works by `require()`-ing a JS
// config object, which no longer exists now that this package is CSS-first.
// See CLAUDE.md for the full migration rationale.
//
// Replaced with a minimal static copy: `manual-test.html` already is the
// preview page (it links `./toucan.css` and includes a working theme
// toggle), so `pnpm start` just needs it served from `./dist`.
async function main() {
  await fse.mkdirp(targetDir);
  await fse.copy(path.join(root, 'manual-test.html'), path.join(targetDir, 'index.html'));
  await fse.copy(path.join(root, 'toucan.css'), path.join(targetDir, 'toucan.css'));
}

main();
