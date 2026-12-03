/**
 * Cache-busting for GitHub Pages, which serves every file with
 * `Cache-Control: max-age=600`. Without this, a browser can pair a fresh
 * index.html with stale CSS/JS for up to 10 minutes after a deploy.
 *
 * Each CSS/JS URL gets `?v=<content hash>`: the stylesheet and entry script
 * directly in index.html, and every ES module through an import map (which
 * remaps the plain relative imports inside the modules). A changed file gets a
 * new URL; unchanged files keep theirs and stay cached.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const HASH_LENGTH = 8;
const STYLESHEET = 'style.css';
const ENTRY_SCRIPT = 'js/app.js';
const SCRIPT_DIR = 'js';
const MARKER_START = '<!-- asset-versions:start -->';
const MARKER_END = '<!-- asset-versions:end -->';
const MARKER_BLOCK = /<!-- asset-versions:start -->[\s\S]*?<!-- asset-versions:end -->/;

const hashOf = (content) => createHash('sha256').update(content).digest('hex').slice(0, HASH_LENGTH);

/** { 'style.css': hash, 'js/app.js': hash, ... } for the site under `root`. */
export async function assetVersions(root) {
  const scripts = (await readdir(path.join(root, SCRIPT_DIR)))
    .filter((name) => name.endsWith('.js'))
    .sort()
    .map((name) => `${SCRIPT_DIR}/${name}`);
  const files = [STYLESHEET, ...scripts];
  const hashes = await Promise.all(files.map(async (file) => hashOf(await readFile(path.join(root, file)))));
  return Object.fromEntries(files.map((file, i) => [file, hashes[i]]));
}

const versioned = (file, versions) => `${file}?v=${versions[file]}`;

function importMapBlock(versions) {
  const imports = Object.fromEntries(
    Object.keys(versions)
      .filter((file) => file.endsWith('.js'))
      .sort()
      .map((file) => [`./${file}`, `./${versioned(file, versions)}`]),
  );
  const json = JSON.stringify({ imports }, null, 2).replaceAll('\n', '\n    ');
  return `${MARKER_START}\n    <script type="importmap">\n    ${json}\n    </script>\n    ${MARKER_END}`;
}

/** Returns index.html with every asset URL pointing at its current version. */
export function stampIndexHtml(html, versions) {
  if (!MARKER_BLOCK.test(html)) {
    throw new Error(`index.html needs the ${MARKER_START} … ${MARKER_END} markers before the first <script>.`);
  }
  return html
    .replace(MARKER_BLOCK, () => importMapBlock(versions))
    .replace(/href="style\.css(\?v=[^"]*)?"/, `href="${versioned(STYLESHEET, versions)}"`)
    .replace(/src="js\/app\.js(\?v=[^"]*)?"/, `src="${versioned(ENTRY_SCRIPT, versions)}"`);
}
