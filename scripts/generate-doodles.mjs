/**
 * generate-doodles.mjs — Generate hand-drawn journal doodles for Home hero
 *
 * 6 elements × 4 variations = 24 images via black-forest-labs/flux-dev.
 * Outputs PNG at 1:1 for iPad tracing → SVG workflow.
 *
 * Usage:
 *   node scripts/generate-doodles.mjs              # run all 6
 *   node scripts/generate-doodles.mjs kettlebell   # run just one
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Load .env
const envPath = path.join(ROOT, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf-8').split('\n')) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const TOKEN = process.env.REPLICATE_API_TOKEN;
if (!TOKEN) { console.error('Missing REPLICATE_API_TOKEN in .env'); process.exit(1); }

const OUT_DIR = path.join(ROOT, 'assets/hero-doodles');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ─── Style anchor — same for every element ───────────────────────────────────

const STYLE = [
  'hand-drawn journal sketch',
  'minimalist line illustration',
  'sparse fine black ink pen lines on warm cream paper background',
  'notebook doodle style',
  'imperfect slightly uncertain pencil-like line weight',
  'single isolated object with generous white space around it',
  'no shading',
  'no crosshatching',
  'no gradient',
  'no texture',
  'no background details',
  'Moleskine journal aesthetic',
  'editorial minimalism',
  'clean composition suitable for vector tracing',
].join(', ');

const NEGATIVE = [
  'photorealistic', '3d render', 'shading', 'crosshatching', 'pencil texture',
  'watercolor', 'ink wash', 'realistic detail', 'multiple objects',
  'background scenery', 'text watermark', 'signature', 'gradient',
  'noise', 'grainy paper texture', 'thick outlines', 'graffiti style',
  'bold colors', 'face', 'eyes',
].join(', ');

// ─── 6 elements ──────────────────────────────────────────────────────────────

const DOODLES = {
  kettlebell: {
    object: 'a classic round kettlebell viewed from the side, simple outline',
    accent: 'on the kettlebell handle grip',
  },
  chat_bubble: {
    object: 'an empty speech chat bubble with three dots inside indicating typing, slightly wobbly hand-drawn outline',
    accent: 'only on the three dots inside',
  },
  stopwatch: {
    object: 'a vintage stopwatch with circular face and crown button on top, side view',
    accent: 'on the center needle',
  },
  sneaker: {
    object: 'a low-top sneaker viewed from the side, laces visible, simple minimal outline',
    accent: 'only on the laces',
  },
  water_bottle: {
    object: 'a reusable water bottle with screw cap, side view, tall narrow shape',
    accent: 'only on the cap',
  },
  stick_figure: {
    object: 'a simple minimalist stick-figure-like person in a squat position, side view, loose hand-drawn lines, no facial features',
    accent: 'none, pure black ink only',
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const sleep = ms => new Promise(r => setTimeout(r, ms));

function buildPrompt(d) {
  const accent = d.accent === 'none, pure black ink only'
    ? 'pure black ink only, no color accent'
    : `no color fill except a small accent of coral pink (#FF7F6B) ${d.accent}`;
  return `${STYLE}. Subject: ${d.object}. Color: ${accent}.`;
}

async function submit(prompt, numOutputs = 4) {
  const res = await fetch('https://api.replicate.com/v1/models/black-forest-labs/flux-dev/predictions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'Prefer': 'wait' },
    body: JSON.stringify({
      input: {
        prompt,
        aspect_ratio: '1:1',
        num_outputs: numOutputs,
        output_format: 'png',
        output_quality: 100,
        num_inference_steps: 28,
        guidance: 3.5,
        disable_safety_checker: false,
      },
    }),
  });
  if (!res.ok) throw new Error(`Submit failed ${res.status}: ${await res.text()}`);
  return res.json();
}

async function poll(id) {
  for (let i = 0; i < 60; i++) {
    await sleep(2500);
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { 'Authorization': `Bearer ${TOKEN}` },
    });
    const data = await res.json();
    if (data.status === 'succeeded') return data.output;
    if (data.status === 'failed' || data.status === 'canceled') {
      throw new Error(`Prediction failed: ${data.error || data.status}`);
    }
  }
  throw new Error('Prediction timed out after ~150s');
}

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

// ─── Main ────────────────────────────────────────────────────────────────────

const filter = process.argv[2];
const entries = Object.entries(DOODLES).filter(([k]) => !filter || k === filter);

console.log(`\nGenerating doodles: ${entries.map(([k]) => k).join(', ')}`);
console.log(`Output: ${OUT_DIR}\n`);

for (const [key, spec] of entries) {
  const prompt = buildPrompt(spec);
  console.log(`→ ${key}`);

  try {
    const pred = await submit(prompt, 4);
    const outputs = pred.status === 'succeeded' ? pred.output : await poll(pred.id);
    const urls = Array.isArray(outputs) ? outputs : [outputs];

    for (let i = 0; i < urls.length; i++) {
      const dest = path.join(OUT_DIR, `${key}-v${i + 1}.png`);
      await download(urls[i], dest);
      console.log(`   ✓ ${path.basename(dest)}`);
    }
  } catch (e) {
    console.error(`   ✗ ${key}: ${e.message}`);
  }
}

console.log(`\nDone. Files in ${OUT_DIR}\n`);
