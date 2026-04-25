#!/usr/bin/env node
/**
 * Detect exercises whose frames are byte-identical on disk.
 *
 * If all frames of an exercise (or unilateral side) hash to the same value,
 * the exercise is effectively a still image and should be marked length=1
 * in client/src/lib/imageAssets.ts to skip the animation timer.
 *
 * Run after generating new WebP variants:
 *   node tools/detect-still-frames.mjs
 */

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'client/public/images/exercises');

const groups = new Map(); // base -> Map(frame -> hash)
for (const f of readdirSync(DIR)) {
  const m = f.match(/^(.+?)_f(\d+)_300\.webp$/);
  if (!m) continue;
  const [, base, frame] = m;
  const hash = createHash('sha1').update(readFileSync(join(DIR, f))).digest('hex').slice(0, 8);
  if (!groups.has(base)) groups.set(base, new Map());
  groups.get(base).set(Number(frame), hash);
}

const allSame = [];
const partialDup = [];
for (const [base, frames] of [...groups].sort()) {
  if (frames.size <= 1) continue;
  const hashes = [...frames.values()];
  const unique = new Set(hashes);
  if (unique.size === 1) {
    allSame.push({ base, count: frames.size, hash: [...unique][0] });
  } else if (unique.size < hashes.length) {
    partialDup.push({ base, frames: Object.fromEntries(frames) });
  }
}

console.log(`Scanned ${groups.size} bases at 300px tier.\n`);

console.log('=== All frames identical (must be still) ===');
for (const { base, count, hash } of allSame) {
  console.log(`  ${base.padEnd(40)} ${count} frames, hash ${hash}`);
}
console.log(`  Total: ${allSame.length}\n`);

console.log('=== Partial frame duplicates (cycle still meaningful, FYI) ===');
for (const { base, frames } of partialDup) {
  console.log(`  ${base}: ${JSON.stringify(frames)}`);
}
console.log(`  Total: ${partialDup.length}`);

if (allSame.length > 0) {
  console.log('\nIf any of these are NOT marked still in client/src/lib/imageAssets.ts');
  console.log("(e.g. frames(id, side, [1]) or frames(id, side, 1)), they will animate");
  console.log('a single image with no visual change → looks like flashing.');
}
