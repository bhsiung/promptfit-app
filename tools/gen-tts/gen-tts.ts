#!/usr/bin/env npx tsx
/**
 * gen-tts — Pre-generate OpenAI TTS audio clips for PromptFit workout announcements
 *
 * Reads OPENAI_API_KEY from .dev.vars (project root).
 * Writes MP3s to client/public/audio/tts/
 * Writes manifest.json with clip durations (seconds) for runtime scheduling.
 *
 * Usage:
 *   npx tsx tools/gen-tts/gen-tts.ts [options]
 *
 * Options:
 *   --voice <name>      OpenAI voice (default: nova)
 *   --lang <code>       Language: en, zh-TW, zh-CN, ja (default: en)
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
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Config ───────────────────────────────────────────────────────────────────

const ROOT = path.resolve(__dirname, '../..');
const OUT_DIR = path.join(ROOT, 'client/public/audio/tts');
const SAMPLES_DIR = path.join(OUT_DIR, 'samples');
const MANIFEST_PATH = path.join(OUT_DIR, 'manifest.json');
const DEV_VARS = path.join(ROOT, '.dev.vars');
const EXERCISES_FILE = path.join(ROOT, 'client/src/lib/exercises.ts');
const LOCALES_DIR = path.join(ROOT, 'client/src/locales');

const ALL_VOICES = ['alloy', 'ash', 'ballad', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer', 'verse'];
const SUPPORTED_LANGS = ['en', 'zh-TW', 'zh-CN', 'ja'] as const;
type Lang = typeof SUPPORTED_LANGS[number];

// Common workout durations and rep counts for pre-generation
const COMMON_DURATIONS = [10, 15, 20, 25, 30, 35, 40, 45, 60];
const COMMON_REPS = [5, 8, 10, 12, 15, 20];

// ─── Language-specific patterns ───────────────────────────────────────────────

const TIMER_PATTERNS: Record<Lang, (name: string, dur: number) => string> = {
  'en':    (name, dur) => `${name}. ${dur} seconds.`,
  'zh-TW': (name, dur) => `${name}。${dur} 秒。`,
  'zh-CN': (name, dur) => `${name}。${dur} 秒。`,
  'ja':    (name, dur) => `${name}。${dur}秒。`,
};

const REPS_PATTERNS: Record<Lang, (name: string, reps: number) => string> = {
  'en':    (name, reps) => `${name}. ${reps} reps.`,
  'zh-TW': (name, reps) => `${name}。${reps} 下。`,
  'zh-CN': (name, reps) => `${name}。${reps} 下。`,
  'ja':    (name, reps) => `${name}。${reps}回。`,
};

const REST_NEXT_PATTERNS: Record<Lang, (name: string) => string> = {
  'en':    (name) => `Next move ${name}, get ready.`,
  'zh-TW': (name) => `下一個 ${name}，準備。`,
  'zh-CN': (name) => `下一个 ${name}，准备。`,
  'ja':    (name) => `次は ${name}、準備。`,
};

// ─── Translated encouraging phrases ──────────────────────────────────────────

interface EncouragingPhrases {
  halfway: string[];
  finish: string[];
  rest: string[];
  complete: string[];
}

const ENCOURAGING_PHRASES: Record<Lang, EncouragingPhrases> = {
  'en': {
    halfway: ['Halfway there!', 'Keep it up!', 'Looking good!', 'You got this!', 'Stay strong!', 'Nice pace!'],
    finish: ['Almost done!', 'Push through!', 'Finish strong!', 'Last few seconds!', "You're almost there!"],
    rest: ['Nice work!', 'Great set!', 'Well done!', 'Solid effort!'],
    complete: ['Amazing job! Workout complete!', 'You crushed it! Workout complete!'],
  },
  'zh-TW': {
    halfway: ['加油，一半了！', '繼續保持！', '很棒喔！', '你可以的！', '撐住！', '節奏很好！'],
    finish: ['快完了！', '再撐一下！', '衝刺！', '最後幾秒！', '就快到了！'],
    rest: ['練得好！', '讚！', '辛苦了！', '很扎實！'],
    complete: ['太強了！練完了！', '你太猛了！練完了！'],
  },
  'zh-CN': {
    halfway: ['加油，一半了！', '继续保持！', '很棒哦！', '你可以的！', '撑住！', '节奏很好！'],
    finish: ['快完了！', '再撑一下！', '冲刺！', '最后几秒！', '就快到了！'],
    rest: ['练得好！', '赞！', '辛苦了！', '很扎实！'],
    complete: ['太强了！练完了！', '你太猛了！练完了！'],
  },
  'ja': {
    halfway: ['半分です！', 'その調子！', 'いい感じ！', 'できます！', '頑張って！', 'いいペース！'],
    finish: ['もう少し！', 'あと少し！', 'ラストスパート！', 'あと数秒！', 'もうすぐ終わり！'],
    rest: ['お疲れ様！', 'ナイス！', 'よくやった！', 'いいセットでした！'],
    complete: ['素晴らしい！トレーニング完了！', 'やりました！トレーニング完了！'],
  },
};

// ─── Translated static phrases ───────────────────────────────────────────────

interface TranslatedStaticPhrases {
  countdown_1: string;
  countdown_2: string;
  countdown_3: string;
  get_ready: string;
  rest: string;
  left: string;
  right: string;
  the_left_side: string;
  the_right_side: string;
  complete: string;
}

const TRANSLATED_STATIC: Record<Exclude<Lang, 'en'>, TranslatedStaticPhrases> = {
  'zh-TW': {
    countdown_1: '一',
    countdown_2: '二',
    countdown_3: '三',
    get_ready: '準備！',
    rest: '休息。',
    left: '左邊。',
    right: '右邊。',
    the_left_side: '左側。',
    the_right_side: '右側。',
    complete: '太厲害了！練完了！做得好！',
  },
  'zh-CN': {
    countdown_1: '一',
    countdown_2: '二',
    countdown_3: '三',
    get_ready: '准备！',
    rest: '休息。',
    left: '左边。',
    right: '右边。',
    the_left_side: '左侧。',
    the_right_side: '右侧。',
    complete: '太厉害了！练完了！做得好！',
  },
  'ja': {
    countdown_1: 'いち',
    countdown_2: 'に',
    countdown_3: 'さん',
    get_ready: '準備して！',
    rest: '休憩。',
    left: '左。',
    right: '右。',
    the_left_side: '左側。',
    the_right_side: '右側。',
    complete: 'おめでとう！トレーニング完了！お疲れ様でした！',
  },
};

// Static phrases — generated once, independent of exercise list (English only)
const STATIC_PHRASES: Array<{ id: string; text: string }> = [
  { id: 'phrase_1',           text: '1' },
  { id: 'phrase_2',           text: '2' },
  { id: 'phrase_3',           text: '3' },
  { id: 'phrase_get_ready',   text: 'Get ready!' },
  { id: 'phrase_rest',        text: 'Rest.' },
  { id: 'phrase_next_up',     text: 'Next up:' },
  { id: 'phrase_left',        text: 'Left.' },
  { id: 'phrase_right',       text: 'Right.' },
  { id: 'phrase_the_left_side',  text: 'The left side.' },
  { id: 'phrase_the_right_side', text: 'The right side.' },
  { id: 'phrase_complete',    text: 'Congratulations! Workout complete. Great job!' },

  // ─── Encouraging mode phrases ────────────────────────────────────────────────

  // Mid-exercise (50% mark)
  { id: 'encourage_halfway_1', text: 'Halfway there!' },
  { id: 'encourage_halfway_2', text: 'Keep it up!' },
  { id: 'encourage_halfway_3', text: 'Looking good!' },
  { id: 'encourage_halfway_4', text: 'You got this!' },
  { id: 'encourage_halfway_5', text: 'Stay strong!' },
  { id: 'encourage_halfway_6', text: 'Nice pace!' },

  // Final push (last 5s)
  { id: 'encourage_finish_1', text: 'Almost done!' },
  { id: 'encourage_finish_2', text: 'Push through!' },
  { id: 'encourage_finish_3', text: 'Finish strong!' },
  { id: 'encourage_finish_4', text: 'Last few seconds!' },
  { id: 'encourage_finish_5', text: "You're almost there!" },

  // Rest start
  { id: 'encourage_rest_1', text: 'Nice work!' },
  { id: 'encourage_rest_2', text: 'Great set!' },
  { id: 'encourage_rest_3', text: 'Well done!' },
  { id: 'encourage_rest_4', text: 'Solid effort!' },

  // Workout complete
  { id: 'encourage_complete_1', text: 'Amazing job! Workout complete!' },
  { id: 'encourage_complete_2', text: 'You crushed it! Workout complete!' },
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

// ─── Exercise extractor (English, from exercises.ts) ─────────────────────────

interface ExerciseData {
  id: string;
  name: string;
  tip: string | null;
  description: string | null;
}

function extractExercises(filePath: string): ExerciseData[] {
  const src = fs.readFileSync(filePath, 'utf8');
  const results: ExerciseData[] = [];

  // Match exercise blocks — extract id, name (single or double quoted), and first pro_tip
  const blockRe = /\{\s*exercise_id:\s*'(\w+)',\s*name:\s*(?:'([^']+)'|"([^"]+)")[\s\S]*?pro_tips:\s*\[(?:'([^']*)'|"([^"]*)")/g;
  let m: RegExpExecArray | null;
  while ((m = blockRe.exec(src)) !== null) {
    const name = m[2] ?? m[3];
    const tip = m[4] ?? m[5];
    results.push({ id: m[1], name, tip: tip || null, description: null });
  }
  return results;
}

// ─── Locale-based exercise loader ─────────────────────────────────────────────

interface LocaleExerciseEntry {
  name: string;
  description: string;
  pro_tips: string[];
}

function loadLocaleExercises(lang: Lang): ExerciseData[] {
  const filePath = path.join(LOCALES_DIR, lang, 'exercises.json');
  if (!fs.existsSync(filePath)) {
    console.error(`❌  Locale file not found: ${filePath}`);
    process.exit(1);
  }
  const data: Record<string, LocaleExerciseEntry> = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return Object.entries(data).map(([id, entry]) => ({
    id,
    name: entry.name,
    tip: entry.pro_tips?.[0] || null,
    description: entry.description || null,
  }));
}

// ─── Load exercises for a given language ──────────────────────────────────────

function loadExercises(lang: Lang): ExerciseData[] {
  if (lang === 'en') {
    // For English: use exercises.ts for names/tips (backward compat),
    // then enrich with descriptions from locale JSON
    const exercises = extractExercises(EXERCISES_FILE);
    const localeFile = path.join(LOCALES_DIR, 'en', 'exercises.json');
    if (fs.existsSync(localeFile)) {
      const localeData: Record<string, LocaleExerciseEntry> = JSON.parse(fs.readFileSync(localeFile, 'utf8'));
      for (const ex of exercises) {
        if (localeData[ex.id]?.description) {
          ex.description = localeData[ex.id].description;
        }
      }
    }
    return exercises;
  }
  return loadLocaleExercises(lang);
}

// ─── Clip ID helpers ──────────────────────────────────────────────────────────

/** Append language suffix for non-English clips */
function langSuffix(lang: Lang): string {
  return lang === 'en' ? '' : `_${lang}`;
}

function clipId(baseId: string, lang: Lang): string {
  return `${baseId}${langSuffix(lang)}`;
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

// ─── MP3 duration estimation ─────────────────────────────────────────────────

/**
 * Estimate MP3 duration from file size.
 * tts-1 outputs ~32kbps CBR MP3. duration ≈ fileSize / (32000/8)
 * More accurate than parsing MP3 frames, good enough for scheduling.
 */
function estimateMp3Duration(filePath: string): number {
  const stat = fs.statSync(filePath);
  // tts-1 uses 32kbps (4000 bytes/sec)
  return Math.round((stat.size / 4000) * 10) / 10;
}

// ─── CLI args ─────────────────────────────────────────────────────────────────

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    voice: 'nova',
    lang: 'en' as Lang,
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
      case '--lang': {
        const val = args[++i];
        if (!SUPPORTED_LANGS.includes(val as Lang)) {
          console.error(`❌  Unsupported language: ${val}`);
          console.error(`    Supported: ${SUPPORTED_LANGS.join(', ')}`);
          process.exit(1);
        }
        opts.lang = val as Lang;
        break;
      }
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
  --lang <code>        Language: ${SUPPORTED_LANGS.join(', ')} (default: en)
  --dry-run            Preview without calling API
  --force              Regenerate files that already exist
  --samples            Generate one clip per voice for comparison prototype
  --sample-text <s>    Text for sample clips (default: "Push-Up. 30 seconds.")
  --list-voices        List all available voices
  --help               Show this help

VOICES
  ${ALL_VOICES.join(', ')}

LANGUAGES
  en      English (default, backward compatible — no suffix)
  zh-TW   Traditional Chinese
  zh-CN   Simplified Chinese
  ja      Japanese

CLIP TYPES
  {id}.mp3              Exercise name only ("Push-Up.")
  {id}_{dur}s.mp3       Exercise + duration ("Push-Up. 30 seconds.")
  {id}_{reps}r.mp3      Exercise + reps ("Push-Up. 12 reps.")
  {id}_desc.mp3         Exercise description
  rest_next_{id}.mp3    Rest countdown ("Next move Push-Up, get ready.")
  {id}_tip.mp3          Pro tip for mid-exercise announcement
  phrase_*.mp3          Static phrases (countdown, rest, complete, etc.)
  encourage_*.mp3       Encouraging mode phrases

  Non-English clips append _{lang}: e.g. push_up_zh-TW.mp3
`);
}

// ─── Build clip list ─────────────────────────────────────────────────────────

function buildStaticPhrases(lang: Lang): Array<{ id: string; text: string }> {
  if (lang === 'en') {
    return [...STATIC_PHRASES];
  }

  // For non-English: translate all static phrases + encouraging phrases
  const suffix = langSuffix(lang);
  const t = TRANSLATED_STATIC[lang];
  const phrases: Array<{ id: string; text: string }> = [];

  // Translated static phrases including countdown numbers
  phrases.push({ id: `phrase_1${suffix}`, text: t.countdown_1 });
  phrases.push({ id: `phrase_2${suffix}`, text: t.countdown_2 });
  phrases.push({ id: `phrase_3${suffix}`, text: t.countdown_3 });
  phrases.push({ id: `phrase_get_ready${suffix}`,   text: t.get_ready });
  phrases.push({ id: `phrase_rest${suffix}`,        text: t.rest });
  phrases.push({ id: `phrase_left${suffix}`,        text: t.left });
  phrases.push({ id: `phrase_right${suffix}`,       text: t.right });
  phrases.push({ id: `phrase_the_left_side${suffix}`,  text: t.the_left_side });
  phrases.push({ id: `phrase_the_right_side${suffix}`, text: t.the_right_side });
  phrases.push({ id: `phrase_complete${suffix}`,    text: t.complete });

  // Translated encouraging phrases
  const enc = ENCOURAGING_PHRASES[lang];
  enc.halfway.forEach((text, i) => phrases.push({ id: `encourage_halfway_${i + 1}${suffix}`, text }));
  enc.finish.forEach((text, i) => phrases.push({ id: `encourage_finish_${i + 1}${suffix}`, text }));
  enc.rest.forEach((text, i) => phrases.push({ id: `encourage_rest_${i + 1}${suffix}`, text }));
  enc.complete.forEach((text, i) => phrases.push({ id: `encourage_complete_${i + 1}${suffix}`, text }));

  return phrases;
}

function buildClipList(exercises: ExerciseData[], lang: Lang): Array<{ id: string; text: string }> {
  const clips: Array<{ id: string; text: string }> = buildStaticPhrases(lang);
  const suffix = langSuffix(lang);
  const timerFn = TIMER_PATTERNS[lang];
  const repsFn = REPS_PATTERNS[lang];
  const restNextFn = REST_NEXT_PATTERNS[lang];

  for (const ex of exercises) {
    // Exercise name only
    const nameDot = lang === 'en' ? `${ex.name}.` : `${ex.name}。`;
    clips.push({ id: `${ex.id}${suffix}`, text: nameDot });

    // Timer-mode clips
    for (const dur of COMMON_DURATIONS) {
      clips.push({
        id: `${ex.id}_${dur}s${suffix}`,
        text: timerFn(ex.name, dur),
      });
    }

    // Reps-mode clips
    for (const reps of COMMON_REPS) {
      clips.push({
        id: `${ex.id}_${reps}r${suffix}`,
        text: repsFn(ex.name, reps),
      });
    }

    // Rest countdown
    clips.push({
      id: `rest_next_${ex.id}${suffix}`,
      text: restNextFn(ex.name),
    });

    // Pro tip (if available)
    if (ex.tip) {
      clips.push({
        id: `${ex.id}_tip${suffix}`,
        text: ex.tip,
      });
    }

    // Description clip (new)
    if (ex.description) {
      clips.push({
        id: `${ex.id}_desc${suffix}`,
        text: ex.description,
      });
    }
  }

  return clips;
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

  // ── Normal mode: all clip types ────────────────────────────────────────────
  const lang = opts.lang;
  const exercises = loadExercises(lang);
  console.log(`\n🌐  Language: ${lang}`);
  console.log(`   Found ${exercises.length} exercises (${exercises.filter(e => e.tip).length} with pro tips, ${exercises.filter(e => e.description).length} with descriptions)`);

  const allClips = buildClipList(exercises, lang);
  console.log(`\n🎙  Generating ${allClips.length} clips  (voice: ${opts.voice}, lang: ${lang})\n`);

  // Breakdown
  const staticClips = buildStaticPhrases(lang).length;
  const nameClips = exercises.length;
  const timerClips = exercises.length * COMMON_DURATIONS.length;
  const repsClips = exercises.length * COMMON_REPS.length;
  const restClips = exercises.length;
  const tipClips = exercises.filter(e => e.tip).length;
  const descClips = exercises.filter(e => e.description).length;
  console.log(`   Breakdown: ${staticClips} static + ${nameClips} names + ${timerClips} timer + ${repsClips} reps + ${restClips} rest + ${tipClips} tips + ${descClips} desc\n`);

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
  if (totalChars > 0) {
    console.log(`   Estimated cost: ~$${estimatedCost} (${totalChars.toLocaleString()} chars)`);
  }
  console.log(`   Output: ${OUT_DIR}`);

  // ── Build duration manifest ────────────────────────────────────────────────
  if (!opts.dryRun) {
    console.log('\n📋  Building duration manifest...');
    const manifest: Record<string, number> = {};
    const mp3Files = fs.readdirSync(OUT_DIR).filter(f => f.endsWith('.mp3'));

    for (const file of mp3Files) {
      const id = file.replace('.mp3', '');
      const filePath = path.join(OUT_DIR, file);
      manifest[id] = estimateMp3Duration(filePath);
    }

    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    console.log(`   ${Object.keys(manifest).length} clips indexed → manifest.json`);
  }

  console.log('');
}

main().catch(err => { console.error(err); process.exit(1); });
