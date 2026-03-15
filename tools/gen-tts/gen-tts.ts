#!/usr/bin/env npx tsx
/**
 * gen-tts — Pre-generate OpenAI TTS audio clips for PromptFit workout announcements
 *
 * Reads OPENAI_API_KEY from .dev.vars (project root).
 * Writes MP3s to client/public/audio/tts/
 *
 * Usage:
 *   npx tsx tools/gen-tts/gen-tts.ts [options]
 *
 * Options:
 *   --voice <name>      OpenAI voice (default: nova)
 *   --dry-run           Print what would be generated, no API calls
 *   --force             Re-generate even if file already exists
 *   --samples           Generate one clip per voice for all voices (proto comparison)
 *   --sample-text <s>   Text used for --samples (default: "Push-Up. 30 seconds.")
 *   --list-voices       Print all available voices and exit
 *   --help              Show this message
 */

import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Config ───────────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'client/public/audio/tts');
const SAMPLES_DIR = path.join(OUT_DIR, 'samples');
const DEV_VARS = path.join(ROOT, '.dev.vars');
const EXERCISES_FILE = path.join(ROOT, 'client/src/lib/exercises.ts');

const ALL_VOICES = ['alloy', 'ash', 'ballad', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer', 'verse'];

// Static phrases — generated once, independent of exercise list
const STATIC_PHRASES: Array<{ id: string; text: string }> = [
  { id: 'phrase_1',           text: '1' },
  { id: 'phrase_2',           text: '2' },
  { id: 'phrase_3',           text: '3' },
  { id: 'phrase_get_ready',   text: 'Get ready!' },
  { id: 'phrase_rest',        text: 'Rest.' },
  { id: 'phrase_next_up',     text: 'Next up:' },
  { id: 'phrase_left',        text: 'Left.' },
  { id: 'phrase_right',       text: 'Right.' },
  { id: 'phrase_complete',    text: 'Congratulations! Workout complete. Great job!' },
];

// ─── .dev.vars parser ─────────────────────────────────────────────────────────

function readDevVars(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const lines = fs.readFileSync(filePath, 'utf8').split('\n');
  const vars: Record<string, string> = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    vars[key] = val;
  }
  return vars;
}

// ─── Exercise name extractor ──────────────────────────────────────────────────

function extractExercises(filePath: string): Array<{ id: string; name: string }> {
  const src = fs.readFileSync(filePath, 'utf8');
  const results: Array<{ id: string; name: string }> = [];

  // Match:  exercise_id: 'push_up', name: 'Push-Up',
  const re = /exercise_id:\s*'(\w+)',\s*name:\s*'([^']+)'/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    results.push({ id: m[1], name: m[2] });
  }
  return results;
}

// ─── OpenAI TTS call ─────────────────────────────────────────────────────────

function callTTS(apiKey: string, text: string, voice: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ model: 'tts-1', input: text, voice });
    const options = {
      hostname: 'api.openai.com',
      path: '/v1/audio/speech',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    };
    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let err = '';
        res.on('data', (d: Buffer) => err += d.toString());
        res.on('end', () => reject(new Error(`OpenAI API ${res.statusCode}: ${err}`)));
        return;
      }
      const chunks: Buffer[] = [];
      res.on('data', (d: Buffer) => chunks.push(d));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ─── CLI args ─────────────────────────────────────────────────────────────────

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    voice: 'nova',
    dryRun: false,
    force: false,
    samples: false,
    sampleText: 'Push-Up. 30 seconds.',
    listVoices: false,
    help: false,
  };
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--voice':       opts.voice = args[++i]; break;
      case '--dry-run':     opts.dryRun = true; break;
      case '--force':       opts.force = true; break;
      case '--samples':     opts.samples = true; break;
      case '--sample-text': opts.sampleText = args[++i]; break;
      case '--list-voices': opts.listVoices = true; break;
      case '--help':        opts.help = true; break;
    }
  }
  return opts;
}

function printHelp() {
  console.log(`
gen-tts — Pre-generate OpenAI TTS audio for PromptFit

USAGE
  npx tsx tools/gen-tts/gen-tts.ts [options]

OPTIONS
  --voice <name>       OpenAI voice to use (default: nova)
  --dry-run            Preview without calling API
  --force              Regenerate files that already exist
  --samples            Generate one clip per voice for comparison prototype
  --sample-text <s>    Text for sample clips (default: "Push-Up. 30 seconds.")
  --list-voices        List all available voices
  --help               Show this help

VOICES
  ${ALL_VOICES.join(', ')}

EXAMPLES
  # Generate all clips with default voice (nova)
  npx tsx tools/gen-tts/gen-tts.ts

  # Dry-run to see what would be generated
  npx tsx tools/gen-tts/gen-tts.ts --dry-run

  # Generate all clips with onyx voice
  npx tsx tools/gen-tts/gen-tts.ts --voice onyx --force

  # Generate voice comparison samples for prototype
  npx tsx tools/gen-tts/gen-tts.ts --samples
`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const opts = parseArgs();

  if (opts.help) { printHelp(); process.exit(0); }
  if (opts.listVoices) { console.log(ALL_VOICES.join('\n')); process.exit(0); }

  // Read API key
  const env = readDevVars(DEV_VARS);
  const apiKey = env['OPENAI_API_KEY'] || process.env.OPENAI_API_KEY || '';
  if (!apiKey && !opts.dryRun) {
    console.error('❌  OPENAI_API_KEY not found in .dev.vars and not set in environment.');
    console.error('    Add it to .dev.vars: OPENAI_API_KEY=sk-...');
    process.exit(1);
  }

  // Ensure output dirs exist
  if (!opts.dryRun) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    if (opts.samples) fs.mkdirSync(SAMPLES_DIR, { recursive: true });
  }

  // ── Sample mode: one clip per voice ────────────────────────────────────────
  if (opts.samples) {
    console.log(`\n🎙  Voice comparison samples — "${opts.sampleText}"\n`);
    let generated = 0, skipped = 0;

    for (const voice of ALL_VOICES) {
      const outPath = path.join(SAMPLES_DIR, `${voice}.mp3`);
      const exists = fs.existsSync(outPath);
      if (exists && !opts.force) {
        console.log(`  ⏭  ${voice}.mp3  (exists, use --force to regenerate)`);
        skipped++;
        continue;
      }
      if (opts.dryRun) {
        console.log(`  [dry-run] ${voice}.mp3  ← "${opts.sampleText}"`);
        generated++;
        continue;
      }
      process.stdout.write(`  ⏳  ${voice}...`);
      try {
        const audio = await callTTS(apiKey, opts.sampleText, voice);
        fs.writeFileSync(outPath, audio);
        console.log(` ✅  ${audio.length.toLocaleString()} bytes`);
        generated++;
      } catch (e) {
        console.log(` ❌  ${(e as Error).message}`);
      }
    }

    console.log(`\n${opts.dryRun ? '[dry-run] ' : ''}✅  ${generated} generated, ${skipped} skipped`);
    console.log(`   Output: ${SAMPLES_DIR}\n`);
    return;
  }

  // ── Normal mode: all exercises + static phrases ─────────────────────────────
  const exercises = extractExercises(EXERCISES_FILE);
  const exerciseClips = exercises.map(ex => ({
    id: ex.id,
    text: `${ex.name}.`,
  }));

  const allClips = [...STATIC_PHRASES, ...exerciseClips];
  console.log(`\n🎙  Generating ${allClips.length} clips  (voice: ${opts.voice})\n`);

  let generated = 0, skipped = 0, errors = 0;
  const costPerChar = 0.000015; // tts-1 pricing: $15/1M chars
  let totalChars = 0;

  for (const clip of allClips) {
    const outPath = path.join(OUT_DIR, `${clip.id}.mp3`);
    const exists = fs.existsSync(outPath);

    if (exists && !opts.force) {
      skipped++;
      continue;
    }

    totalChars += clip.text.length;

    if (opts.dryRun) {
      console.log(`  [dry-run] ${clip.id}.mp3  ← "${clip.text}"`);
      generated++;
      continue;
    }

    process.stdout.write(`  ⏳  ${clip.id}...`);
    try {
      const audio = await callTTS(apiKey, clip.text, opts.voice);
      fs.writeFileSync(outPath, audio);
      console.log(` ✅`);
      generated++;
    } catch (e) {
      console.log(` ❌  ${(e as Error).message}`);
      errors++;
    }
  }

  const estimatedCost = (totalChars * costPerChar).toFixed(4);
  console.log(`\n${opts.dryRun ? '[dry-run] ' : ''}✅  ${generated} generated, ${skipped} skipped, ${errors} errors`);
  if (!opts.dryRun && generated > 0) {
    console.log(`   Estimated cost: ~$${estimatedCost}`);
  }
  console.log(`   Output: ${OUT_DIR}\n`);
}

main().catch(err => { console.error(err); process.exit(1); });
