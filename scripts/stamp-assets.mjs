#!/usr/bin/env node
/** Rewrites index.html so every CSS/JS URL carries its current content hash. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { assetVersions, stampIndexHtml } from './asset-versions.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const indexPath = new URL('../index.html', import.meta.url);

try {
  const html = await readFile(indexPath, 'utf8');
  const stamped = stampIndexHtml(html, await assetVersions(root));
  if (stamped === html) {
    console.log('index.html already up to date');
  } else {
    await writeFile(indexPath, stamped);
    console.log('index.html stamped with new asset versions');
  }
} catch (error) {
  console.error(`stamp failed: ${error.message}`);
  process.exitCode = 1;
}
