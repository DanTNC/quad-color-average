import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { stampIndexHtml, assetVersions } from '../scripts/asset-versions.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

test('index.html carries the current content hash of every CSS/JS file (run `npm run stamp`)', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const stamped = stampIndexHtml(html, await assetVersions(ROOT));
  assert.equal(html, stamped, 'index.html is out of date — run `npm run stamp` and commit the result');
});

test('stampIndexHtml rewrites the stylesheet, entry script and import map', () => {
  const html = [
    '<!-- asset-versions:start --><!-- asset-versions:end -->',
    '<link rel="stylesheet" href="style.css?v=old" />',
    '<script type="module" src="js/app.js"></script>',
  ].join('\n');
  const versions = { 'style.css': 'aaaa1111', 'js/app.js': 'bbbb2222', 'js/text.js': 'cccc3333' };
  const out = stampIndexHtml(html, versions);
  assert.match(out, /href="style\.css\?v=aaaa1111"/);
  assert.match(out, /src="js\/app\.js\?v=bbbb2222"/);
  const map = JSON.parse(out.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(map, {
    imports: {
      './js/app.js': './js/app.js?v=bbbb2222',
      './js/text.js': './js/text.js?v=cccc3333',
    },
  });
  assert.equal(stampIndexHtml(out, versions), out, 'stamping is idempotent');
});
