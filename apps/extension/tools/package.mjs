#!/usr/bin/env node
/* Package the built SaylientAI extension into
 * dist/saylient-extension.zip.
 *
 * The zip contains the WXT build output (.output/chrome-mv3,
 * manifest.json at the zip root so Chrome can load it after
 * extraction) plus README.md and docs/SECURITY.md +
 * docs/STRUCTURE.md for humans opening the zip. File order is
 * sorted and timestamps are fixed (1980-01-01) so repeated
 * packages of the same build are byte-identical.
 *
 * Usage: npm run package   (builds first, then packages)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const EXT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(EXT_DIR, '.output', 'chrome-mv3');
const DIST_DIR = path.join(EXT_DIR, 'dist');
const FIXED_MTIME = new Date(Date.UTC(1980, 0, 1, 0, 0, 0));

if (!fs.existsSync(path.join(OUT_DIR, 'manifest.json'))) {
  console.error('missing build output: run `npm run build` first');
  process.exit(1);
}

const files = {};
const addTree = (dir, prefix) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) addTree(full, rel);
    else if (entry.isFile()) {
      files[rel] = [new Uint8Array(fs.readFileSync(full)), { mtime: FIXED_MTIME }];
    }
  }
};
addTree(OUT_DIR, '');
for (const rel of ['README.md', 'docs/SECURITY.md', 'docs/STRUCTURE.md']) {
  files[rel] = [
    new Uint8Array(fs.readFileSync(path.join(EXT_DIR, rel))),
    { mtime: FIXED_MTIME },
  ];
}

const sorted = {};
for (const key of Object.keys(files).sort()) sorted[key] = files[key];
const zipped = zipSync(sorted, { level: 9 });

fs.mkdirSync(DIST_DIR, { recursive: true });
const outPath = path.join(DIST_DIR, 'saylient-extension.zip');
fs.writeFileSync(outPath, zipped);
console.log(
  `wrote ${outPath} (${Object.keys(sorted).length} files, ${zipped.length} bytes)`,
);
