#!/usr/bin/env node
/**
 * fix-cjk-spacing.mjs — Remove spaces between CJK and Latin/number characters
 *
 * "你的 AI 私人教練" → "你的AI私人教練"
 * "AI 帮你搞定" → "AI帮你搞定"
 *
 * Preserves:
 *  - Spaces between Latin words ("ChatGPT Plus" stays "ChatGPT Plus")
 *  - Newlines (\n escape within JSON strings)
 *  - Original JSON formatting (arrays, indentation, trailing newlines)
 *
 * Approach: text-based regex on the raw file content — does NOT parse + re-stringify.
 * This preserves compact arrays, key order, and any whitespace idiosyncrasies.
 * Safe because the CJK↔Latin boundary regex cannot match JSON syntax tokens.
 *
 * Usage:
 *   node scripts/fix-cjk-spacing.mjs           # fix all zh-TW + zh-CN locales
 *   node scripts/fix-cjk-spacing.mjs --dry     # preview without writing
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES_DIR = path.join(ROOT, 'client/src/locales');
const TARGETS = ['zh-TW', 'zh-CN'];

const DRY = process.argv.includes('--dry');

// CJK ranges — Han unified + extensions (covers Traditional, Simplified, Kanji)
const CJK = '\\u4e00-\\u9fff\\u3400-\\u4dbf';
const R_CJK_LATIN = new RegExp(`([${CJK}]) +([A-Za-z0-9])`, 'g');
const R_LATIN_CJK = new RegExp(`([A-Za-z0-9]) +([${CJK}])`, 'g');

function fixText(text) {
  let result = text;
  let prev;
  // Loop because "你 AI 我" needs two passes (overlapping group boundaries)
  do {
    prev = result;
    result = result.replace(R_CJK_LATIN, '$1$2').replace(R_LATIN_CJK, '$1$2');
  } while (result !== prev);
  return result;
}

// Count affected LINE diffs for a readable summary
function countChangedLines(before, after) {
  const b = before.split('\n');
  const a = after.split('\n');
  let n = 0;
  for (let i = 0; i < b.length; i++) if (b[i] !== a[i]) n++;
  return n;
}

let totalFiles = 0;
let totalLines = 0;
const samples = [];

for (const locale of TARGETS) {
  const dir = path.join(LOCALES_DIR, locale);
  if (!fs.existsSync(dir)) continue;

  for (const file of fs.readdirSync(dir).sort()) {
    if (!file.endsWith('.json')) continue;
    const p = path.join(dir, file);
    const orig = fs.readFileSync(p, 'utf-8');
    const fixed = fixText(orig);
    if (fixed === orig) continue;

    // Sanity check: still valid JSON
    try { JSON.parse(fixed); } catch (e) {
      console.error(`  !! ${locale}/${file} — JSON broke after fix; skipping. ${e.message}`);
      continue;
    }

    const changes = countChangedLines(orig, fixed);
    totalFiles++;
    totalLines += changes;

    // Sample diffs
    const bl = orig.split('\n');
    const al = fixed.split('\n');
    for (let i = 0; i < bl.length && samples.length < 8; i++) {
      if (bl[i] !== al[i]) {
        const trim = s => s.trim().slice(0, 100);
        samples.push(`    ${locale}/${file}: ${trim(bl[i])} → ${trim(al[i])}`);
      }
    }

    console.log(`  ${locale}/${file} — ${changes} lines affected`);

    if (!DRY) fs.writeFileSync(p, fixed);
  }
}

console.log(`\n${DRY ? '[DRY RUN]' : 'Wrote'}: ${totalFiles} files, ${totalLines} lines affected.`);
if (samples.length) {
  console.log('\nSamples:');
  samples.forEach(s => console.log(s));
}
