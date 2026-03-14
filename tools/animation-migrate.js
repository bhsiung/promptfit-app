#!/usr/bin/env node
/**
 * animation-migrate — copy exercise animation frames into promptfit-app
 *
 * Naming convention (input files must match):
 *   animation_{exercise_id}_{bilateral|left|right}_stage{n}_f{n}.png
 *
 * Usage:
 *   ./tools/animation-migrate.js [OPTIONS] <file1> [file2 ...]
 *   ./tools/animation-migrate.js [OPTIONS] --from <dir>
 *
 * Options:
 *   --dest  <dir>    Destination directory  [default: client/public/images/exercises]
 *   --stage <n>      Only copy files from stage N (e.g. --stage 3)
 *   --from  <dir>    Read all matching files from this source directory
 *   --dry-run        Print what would happen without copying anything
 *   --help           Show this message
 *
 * Examples:
 *   # Copy specific files
 *   ./tools/animation-migrate.js animation_dead_bug_bilateral_stage3_f3.png
 *
 *   # Copy everything stage3 from promptfit-internal
 *   ./tools/animation-migrate.js --stage 3 \
 *     --from ../promptfit-internal/client/public/images/exercises
 *
 *   # Dry-run to preview
 *   ./tools/animation-migrate.js --dry-run --stage 3 \
 *     --from ../promptfit-internal/client/public/images/exercises
 */

import fs from 'fs';
import path from 'path';

// ─── Filename parser ──────────────────────────────────────────────────────────
// Pattern: animation_{exercise_id}_{lateral}_stage{stage}_f{frame}.png
const PATTERN = /^animation_(.+)_(bilateral|left|right)_stage(\d+)_f(\d+)\.png$/;

function parseFilename(filename) {
  const base = path.basename(filename);
  const m = base.match(PATTERN);
  if (!m) return null;
  return {
    exerciseId: m[1],
    lateral:    m[2],           // 'bilateral' | 'left' | 'right'
    stage:      parseInt(m[3], 10),
    frame:      parseInt(m[4], 10),
    basename:   base,
  };
}

// ─── Arg parsing ──────────────────────────────────────────────────────────────
const args = process.argv.slice(2);

if (args.includes('--help') || args.length === 0) {
  console.log(fs.readFileSync(new URL(import.meta.url), 'utf8')
    .match(/\/\*\*([\s\S]*?)\*\//)[0]
    .replace(/^\/\*\*|\*\/$/g, '')
    .replace(/^ \* ?/gm, ''));
  process.exit(0);
}

let dest      = 'client/public/images/exercises';
let stageFilter = null;
let fromDir   = null;
let dryRun    = false;
const inputFiles = [];

for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '--dest':   dest        = args[++i]; break;
    case '--stage':  stageFilter = parseInt(args[++i], 10); break;
    case '--from':   fromDir     = args[++i]; break;
    case '--dry-run': dryRun     = true; break;
    default:
      if (args[i].startsWith('--')) { console.error(`Unknown option: ${args[i]}`); process.exit(1); }
      inputFiles.push(args[i]);
  }
}

// ─── Collect source files ─────────────────────────────────────────────────────
let sources = [...inputFiles];

if (fromDir) {
  const resolved = path.resolve(fromDir);
  if (!fs.existsSync(resolved)) {
    console.error(`Source directory not found: ${resolved}`);
    process.exit(1);
  }
  const all = fs.readdirSync(resolved)
    .filter(f => PATTERN.test(f))
    .map(f => path.join(resolved, f));
  sources.push(...all);
}

if (sources.length === 0) {
  console.error('No input files. Pass file paths or use --from <dir>.');
  process.exit(1);
}

// ─── Resolve destination ──────────────────────────────────────────────────────
const destDir = path.resolve(dest);
if (!dryRun) {
  fs.mkdirSync(destDir, { recursive: true });
}

// ─── Process files ────────────────────────────────────────────────────────────
const results = { copied: [], skipped: [], invalid: [] };

for (const src of sources) {
  const srcPath = path.resolve(src);
  const parsed  = parseFilename(srcPath);

  if (!parsed) {
    results.invalid.push(path.basename(srcPath));
    continue;
  }

  if (stageFilter !== null && parsed.stage !== stageFilter) {
    results.skipped.push(`${parsed.basename}  (stage ${parsed.stage}, want ${stageFilter})`);
    continue;
  }

  const destPath = path.join(destDir, parsed.basename);

  if (!dryRun) {
    fs.copyFileSync(srcPath, destPath);
  }

  results.copied.push({
    src:  srcPath,
    dest: destPath,
    parsed,
  });
}

// ─── Report ───────────────────────────────────────────────────────────────────
const tag = dryRun ? '[dry-run] ' : '';

if (results.invalid.length) {
  console.log(`\n⚠️  Skipped (name doesn't match convention):`);
  results.invalid.forEach(f => console.log(`   ${f}`));
}

if (results.skipped.length) {
  console.log(`\n⏭  Skipped (stage filter):`);
  results.skipped.forEach(f => console.log(`   ${f}`));
}

if (results.copied.length === 0) {
  console.log('\nNothing to copy.');
  process.exit(0);
}

// Group by exercise for a clean summary
const byExercise = {};
for (const r of results.copied) {
  const key = `${r.parsed.exerciseId}/${r.parsed.lateral}`;
  (byExercise[key] ??= []).push(r.parsed.frame);
}

console.log(`\n${tag}✅ Copied ${results.copied.length} file(s) → ${destDir}\n`);

for (const [key, frames] of Object.entries(byExercise)) {
  frames.sort((a, b) => a - b);
  console.log(`   ${key}  frames [${frames.join(', ')}]`);
}

// ─── imageAssets.ts hint ──────────────────────────────────────────────────────
console.log('\n─── imageAssets.ts entries to add/verify ─────────────────────────\n');

// Group all frames per exercise+lateral
const entries = {};
for (const r of results.copied) {
  const { exerciseId, lateral, frame, basename } = r.parsed;
  const key = `${exerciseId}__${lateral}`;
  (entries[key] ??= { exerciseId, lateral, frames: [] }).frames.push({ frame, basename });
}

for (const { exerciseId, lateral, frames } of Object.values(entries)) {
  frames.sort((a, b) => a.frame - b.frame);
  const isBilateral = lateral === 'bilateral';
  const webPath = f => `'/images/exercises/${f}'`;

  if (isBilateral) {
    console.log(`  ${exerciseId}: {`);
    frames.forEach(({ frame, basename }) => {
      console.log(`    frame${frame}: placeholderSet(${webPath(basename)}),`);
    });
    console.log(`  },`);
  } else {
    // unilateral side
    console.log(`  // ${exerciseId} — ${lateral}`);
    frames.forEach(({ frame, basename }) => {
      console.log(`    frame${frame}: placeholderSet(${webPath(basename)}),`);
    });
  }
  console.log('');
}
