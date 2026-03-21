#!/usr/bin/env node
/**
 * resize-frames — Generate responsive WebP variants from source PNGs
 *
 * Input:  assets/exercises/*.png (1024×1024 source of truth)
 * Output: client/public/images/exercises/{id}_{side}_f{n}_{size}.webp
 *
 * Sizes: 150, 300, 512, 600, 1024
 * Format: WebP quality 90
 * Idempotent: skips if output is newer than source
 *
 * Usage:
 *   node tools/resize-frames.mjs              # process all
 *   node tools/resize-frames.mjs dead_bug     # process one exercise
 *   node tools/resize-frames.mjs --force      # regenerate all
 */

import { readdir, stat, mkdir } from 'node:fs/promises';
import { join, basename, extname } from 'node:path';
import sharp from 'sharp';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC_DIR = join(ROOT, 'assets/exercises');
const OUT_DIR = join(ROOT, 'client/public/images/exercises');

const SIZES = [150, 300, 512, 600, 1024];
const QUALITY = 90;

/**
 * Parse a source PNG filename into { id, side, frame } for output naming.
 *
 * Supports two naming conventions:
 *   animation_{id}_{bilateral|left|right}_stage{n}_f{n}.png
 *   {id}_f{n}_stage{n}_{hash}.png
 *   {id}_{left|right}_f{n}_stage{n}_{hash}.png
 */
function parseFilename(name) {
  // Convention 1: animation_{id}_{side}_stage{n}_f{n}.png
  const m1 = name.match(/^animation_(.+?)_(bilateral|left|right)_stage\d+_f(\d+)\.png$/);
  if (m1) {
    const side = m1[2] === 'bilateral' ? 'bilateral' : m1[2];
    return { id: m1[1], side, frame: parseInt(m1[3], 10) };
  }

  // Convention 2: {id}_{left|right}_f{n}_stage{n}_{hash}.png
  const m2 = name.match(/^(.+?)_(left|right)_f(\d+)_stage\d+_[a-f0-9]+\.png$/);
  if (m2) {
    return { id: m2[1], side: m2[2], frame: parseInt(m2[3], 10) };
  }

  // Convention 3: {id}_f{n}_stage{n}_{hash}.png (bilateral)
  const m3 = name.match(/^(.+?)_f(\d+)_stage\d+_[a-f0-9]+\.png$/);
  if (m3) {
    return { id: m3[1], side: 'bilateral', frame: parseInt(m3[2], 10) };
  }

  return null;
}

/**
 * Build output filename: {id}_{side}_f{frame}_{size}.webp
 */
function outputName(parsed, size) {
  return `${parsed.id}_${parsed.side}_f${parsed.frame}_${size}.webp`;
}

async function fileExists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function isNewer(src, dst) {
  try {
    const [srcStat, dstStat] = await Promise.all([stat(src), stat(dst)]);
    return dstStat.mtimeMs >= srcStat.mtimeMs;
  } catch {
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const filterIds = args.filter(a => !a.startsWith('--'));

  // Ensure output directory exists
  await mkdir(OUT_DIR, { recursive: true });

  const files = (await readdir(SRC_DIR)).filter(f => extname(f) === '.png');

  let processed = 0;
  let skipped = 0;

  for (const file of files) {
    const parsed = parseFilename(file);
    if (!parsed) {
      console.warn(`  SKIP (unrecognised): ${file}`);
      continue;
    }

    // Filter by exercise ID if specified
    if (filterIds.length > 0 && !filterIds.includes(parsed.id)) continue;

    const srcPath = join(SRC_DIR, file);

    for (const size of SIZES) {
      const outFile = outputName(parsed, size);
      const outPath = join(OUT_DIR, outFile);

      // Skip if output is newer than source (unless --force)
      if (!force && await isNewer(srcPath, outPath)) {
        skipped++;
        continue;
      }

      await sharp(srcPath)
        .resize(size, size, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
        .webp({ quality: QUALITY })
        .toFile(outPath);

      processed++;
    }

    console.log(`  ✓ ${parsed.id} (${parsed.side} f${parsed.frame})`);
  }

  console.log(`\nDone: ${processed} generated, ${skipped} skipped (up-to-date)`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
