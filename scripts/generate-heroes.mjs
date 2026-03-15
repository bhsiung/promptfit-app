/**
 * generate-heroes.mjs — Batch hero image generator for PromptFit exercises
 *
 * Reads hero-images-tracker.json, picks the next N missing exercises,
 * generates images via nano-banana-2 (Replicate), saves to client/public/,
 * and updates both tracker + client/src/lib/heroImages.ts.
 *
 * Usage:
 *   REPLICATE_API_TOKEN=r8_... node scripts/generate-heroes.mjs [--batch 20]
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const TOKEN = process.env.REPLICATE_API_TOKEN;
if (!TOKEN) { console.error('Missing REPLICATE_API_TOKEN'); process.exit(1); }

const BATCH = parseInt(process.argv.find(a => a.startsWith('--batch='))?.split('=')[1] ?? '20');
const TRACKER_PATH = path.join(ROOT, 'hero-images-tracker.json');
const PUBLIC_DIR   = path.join(ROOT, 'client/public');
const HERO_TS_PATH = path.join(ROOT, 'client/src/lib/heroImages.ts');

// ─── Style constants ──────────────────────────────────────────────────────────

const FEMALE_STYLE = 'Athletic woman, teal sports bra, dark leggings. Cozy home gym, warm morning light through linen curtains, wooden floor, yoga mat, cream walls. Editorial fitness photoshoot, 35mm lens, shallow depth of field. Photorealistic 2K.';
const MALE_STYLE   = 'Athletic man, fitted charcoal t-shirt, dark athletic shorts. Cozy home gym, warm morning light through linen curtains, wooden floor, yoga mat, cream walls. Editorial fitness photoshoot, 35mm lens, shallow depth of field. Photorealistic 2K.';

// ─── Exercise pose descriptions ───────────────────────────────────────────────

const POSES = {
  // Lower body
  bodyweight_squat:       'performing a bodyweight squat, thighs parallel to floor, arms extended forward for balance, upright torso',
  goblet_squat:           'performing a deep goblet squat holding a kettlebell at chest height, elbows inside knees',
  db_back_squat:          'performing a squat with dumbbells held at shoulders, mid-squat depth, upright torso',
  kb_front_squat:         'performing a kettlebell front squat with kettlebell in rack position, squatting deep with elbows high',
  sumo_squat:             'performing a sumo squat, wide stance, toes pointed out 45 degrees, hips low, hands clasped at chest',
  split_squat:            'performing a split squat, front knee bent at 90 degrees directly over ankle, back knee hovering just above floor',
  bulgarian_split_squat:  'performing a Bulgarian split squat, rear foot elevated on bench behind, front leg in deep lunge, torso upright',
  forward_lunge:          'performing a forward lunge, stepping forward with front knee over ankle, back knee near floor, arms at sides',
  walking_lunge:          'mid walking lunge, stepping forward with controlled depth, alternating legs, arms relaxed at sides',
  lateral_lunge:          'performing a lateral lunge, stepping wide to one side, hips pushed back, knee tracking over foot, opposite leg straight',
  curtsy_lunge:           'performing a curtsy lunge, one leg crossed diagonally behind the other, lowering toward floor, hands on hips',
  step_up:                'stepping up onto a sturdy wooden box, driving through the lead foot, opposite knee driving up',
  box_step_up:            'standing fully on top of a wooden box at the top of a step-up, hips extended, looking forward',
  glute_bridge:           'performing a glute bridge, lying on back, feet planted on mat, hips raised high, glutes squeezed at top, arms at sides',
  single_leg_glute_bridge:'performing a single-leg glute bridge, lying on back, one leg extended, hips raised high and level',
  hip_thrust:             'performing a hip thrust, upper back against bench, hips fully extended at top, dumbbell resting on hips',
  db_rdl:                 'performing a Romanian deadlift with dumbbells, hip hinge with flat back, dumbbells close to legs at mid-shin height',
  single_leg_rdl:         'performing a single-leg Romanian deadlift, balancing on one leg, hinging forward with flat back, dumbbell hanging',
  kb_deadlift:            'performing a kettlebell deadlift, standing tall at lockout, kettlebell in both hands in front, shoulders back',
  sumo_deadlift:          'performing a sumo deadlift at lockout, wide stance, hips fully extended, kettlebell in both hands between legs',
  calf_raise:             'performing a calf raise, rising on tiptoes on edge of a step, arms lightly holding wall for balance',
  single_leg_calf_raise:  'performing a single-leg calf raise, balancing on one foot, risen on tiptoe, fingertip on wall',
  wall_sit:               'performing a wall sit, back flat against wall, thighs parallel to floor at 90 degrees, arms resting on thighs',
  kb_swing:               'performing a kettlebell swing at top of arc, arms extended to shoulder height, hips snapped forward, strong stance',

  // Push (male)
  push_up:                'at the bottom of a push-up, chest near floor, elbows at 45 degrees, body in perfect plank line',
  incline_push_up:        'performing an incline push-up, hands on bench, body in straight line, lowering chest toward bench',
  decline_push_up:        'performing a decline push-up, feet elevated on bench, hands on floor, body angled downward',
  diamond_push_up:        'performing a diamond push-up, hands close together forming a diamond shape, lowering chest',
  db_floor_press:         'performing a dumbbell floor press, lying on back on mat, pressing dumbbells above chest, elbows near floor',
  db_bench_press:         'performing a dumbbell bench press on flat bench, pressing dumbbells to full extension, controlled',
  incline_db_press:       'performing an incline dumbbell press on inclined bench, pressing dumbbells overhead at 45 degree angle',
  db_shoulder_press:      'performing a seated dumbbell shoulder press, pressing dumbbells overhead from ear height, core braced',
  arnold_press:           'performing an Arnold press, rotating dumbbells from palms-in at chin to palms-out overhead',
  lateral_raise:          'performing lateral raises with dumbbells, arms raised to shoulder height, slight forward lean',
  front_raise:            'performing front raises with dumbbells, arms extended forward to shoulder height, controlled',
  pike_push_up:           'performing a pike push-up, hips high in inverted V position, head lowering toward floor between hands',
  tricep_dip:             'performing a tricep dip, hands on bench behind, body lowered with elbows bent, legs extended',
  overhead_tricep_extension: 'performing an overhead tricep extension with dumbbell held overhead in both hands, elbows bent',
  close_grip_press:       'performing a close-grip dumbbell press on mat, arms close together, pressing from chest',

  // Pull (male)
  pull_up:                'at the top of a pull-up on a bar, chin above bar, overhand grip, elbows fully bent, core tight',
  chin_up:                'performing a chin-up with underhand grip, chin above bar, biceps fully contracted',
  neutral_grip_pull_up:   'performing a neutral-grip pull-up with palms facing each other, chin above bar',
  assisted_pull_up:       'performing an assisted pull-up with resistance band around feet, pulling chin above bar',
  inverted_row:           'performing an inverted row under a bar, body in plank, chest touching bar, elbows pulled back',
  db_row:                 'performing a dumbbell row, one hand on bench, pulling dumbbell to hip, elbow driving back',
  single_arm_db_row:      'performing a single-arm dumbbell row, bent over, pulling dumbbell to hip with control',
  renegade_row:           'in push-up position on dumbbells, rowing one dumbbell to hip, hips level and stable',
  face_pull:              'performing face pulls with resistance band attached to door, pulling to face level with elbows high',
  rear_delt_raise:        'performing bent-over rear delt raises, dumbbells raised to shoulder height, slight forward lean',
  hammer_curl:            'performing hammer curls, neutral grip dumbbells, curling to shoulder height, controlled',
  bicep_curl:             'performing bicep curls with dumbbells, arms supinated at top, peak contraction',
  concentration_curl:     'performing a concentration curl seated, elbow braced on inner thigh, dumbbell curled to shoulder',
  preacher_curl:          'performing a preacher curl with dumbbell on angled pad, full range of motion',
  upright_row:            'performing upright rows with dumbbells, elbows raised high, dumbbells near chin',
  lat_pulldown:           'performing a lat pulldown with resistance band overhead, elbows driving down and back',
  band_pull_apart:        'performing band pull-aparts, arms extended at shoulder height, band stretched wide across chest',
  dead_hang:              'performing a dead hang from pull-up bar, arms fully extended, body relaxed and long',
  scapular_pull_up:       'performing a scapular pull-up from dead hang, shoulders depressed, slight lift without bending elbows',
  high_row:               'performing a high row with resistance band, elbows above shoulder level, squeezing upper back',

  // Core (female)
  plank:                  'holding a perfect forearm plank, body in straight line, core tight, looking down at mat',
  side_plank:             'holding a side plank on forearm, hips stacked and elevated, free arm raised toward ceiling',
  hollow_hold:            'performing a hollow hold, lying on back, lower back pressed to mat, legs extended and raised, arms overhead',
  dead_bug:               'performing a dead bug, on back, extending opposite arm and leg toward floor, lower back flat on mat',
  hanging_leg_raise:      'performing a hanging leg raise on pull-up bar, legs raised to hip height, controlled movement',
  hanging_knee_raise:     'performing hanging knee raises from pull-up bar, knees driving toward chest',
  lying_leg_raise:        'performing lying leg raises, on back on mat, legs raised to vertical then slowly lowering',
  reverse_crunch:         'performing a reverse crunch, lying on back, knees curling toward chest, hips lifting slightly',
  russian_twist:          'performing Russian twists, seated with torso leaned back, rotating side to side with hands clasped',
  bicycle_crunch:         'performing bicycle crunches, lying on back, elbow to opposite knee, alternating with control',
  mountain_climber:       'performing mountain climbers in high plank position, driving one knee forward while other is extended',
  v_up:                   'performing a V-up, simultaneously raising straight legs and torso to meet in the middle',
  toe_touch_crunch:       'performing toe-touch crunches, legs vertical, reaching hands toward toes, upper back curling off mat',
  flutter_kick:           'performing flutter kicks, lying on back, alternating small kicks with straight legs raised low',
  ab_rollout:             'performing an ab rollout with ab wheel, extended forward with arms straight, hips low',
  cable_crunch:           'performing cable crunches, kneeling, crunching ribs toward pelvis against resistance band',
  bird_dog:               'performing a bird dog, on all fours, extending opposite arm and leg parallel to floor',
  superman_hold:          'performing a superman hold, lying face down, arms and legs raised, back and glutes engaged',
  side_plank_reach:       'performing a side plank reach, from side plank threading top arm under body then opening up',
  woodchopper:            'performing a woodchopper rotation with dumbbell, rotating torso diagonally across body',

  // Conditioning (female)
  burpee:                 'mid-burpee at the standing jump phase, arms overhead, leaving the ground, explosive energy',
  squat_jump:             'performing a squat jump, leaving the ground at the top, arms swinging up, full extension',
  lunge_jump:             'mid jump lunge in the air, switching legs, arms helping for balance, explosive and athletic',
  skater_jump:            'mid skater jump, bounding laterally off one foot, opposite arm reaching toward landing foot',
  box_jump:               'landing softly on top of wooden box in quarter squat position, arms balanced, controlled',
  high_knees:             'performing high knees, running in place, knees driving high, arms pumping, tall posture',
  butt_kicks:             'performing butt kicks, running in place, heels kicking up toward glutes, light on feet',
  battle_rope_wave:       'performing battle rope waves in athletic stance, creating alternating waves, intense focus',
  kb_clean:               'performing a kettlebell clean at the rack position, kettlebell resting on forearm at shoulder',
  kb_snatch:              'performing a kettlebell snatch at lockout, arm fully extended overhead, stable stance',
  db_thruster:            'performing a dumbbell thruster at top of press, arms extended overhead from a squat drive',
  clean_and_press:        'performing a clean and press, kettlebell pressed fully overhead at lockout, strong base',
  farmer_carry:           'performing a farmer carry, walking with dumbbells at sides, tall posture, confident stride',
  suitcase_carry:         'performing a suitcase carry, walking with one dumbbell at side, resisting lateral tilt, upright',
  bear_crawl:             'performing a bear crawl on hands and feet, knees hovering low above mat, moving forward',
  crab_walk:              'performing a crab walk, hands and feet on floor, hips elevated, moving sideways with control',
  sled_push:              'performing a sled push, driving forward in athletic stance, hands on poles, powerful stride',
  sled_pull:              'performing a sled pull, stepping backward with rope in hands, resisting load with strong stance',
  rowing_machine:         'performing a rowing machine stroke at the finish, leaning back slightly, handle pulled to ribs',
  jump_rope:              'performing jump rope, light on feet mid-jump, wrists turning rope, tall posture, focused',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function submitPrediction(prompt, aspectRatio = '16:9') {
  const res = await fetch('https://api.replicate.com/v1/models/google/nano-banana-2/predictions', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { prompt, aspect_ratio: aspectRatio, output_format: 'jpg', output_quality: 90 } }),
  });
  if (!res.ok) throw new Error(`Submit failed: ${res.status} ${await res.text()}`);
  return (await res.json()).id;
}

async function pollPrediction(id) {
  for (let attempt = 0; attempt < 30; attempt++) {
    await sleep(5000);
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: { 'Authorization': `Bearer ${TOKEN}` },
    });
    const data = await res.json();
    if (data.status === 'succeeded') return data.output;
    if (data.status === 'failed') throw new Error(`Prediction ${id} failed: ${data.error}`);
  }
  throw new Error(`Prediction ${id} timed out`);
}

async function downloadImage(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

function buildPrompt(exercise) {
  const pose = POSES[exercise.exercise_id];
  if (!pose) return null;
  const style = exercise.character === 'male' ? MALE_STYLE : FEMALE_STYLE;
  return `Fitness photoshoot of a person ${pose}. ${style}`;
}

function updateTracker(tracker, exerciseId, heroPath) {
  const entry = tracker.exercises.find(e => e.exercise_id === exerciseId);
  if (entry) { entry.hero_status = 'done'; entry.hero_path = heroPath; }
}

function updateHeroImages(newEntries) {
  const src = fs.readFileSync(HERO_TS_PATH, 'utf-8');
  const additions = newEntries
    .map(([id, path]) => `  ${id}: '${path}',`)
    .join('\n');
  const updated = src.replace(
    /export const HERO_IMAGE_MAP[^=]*=\s*\{([^}]*)\}/,
    (_, inner) => `export const HERO_IMAGE_MAP: Record<string, string> = {\n${inner.trimEnd()}\n${additions}\n}`,
  );
  fs.writeFileSync(HERO_TS_PATH, updated);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const tracker = JSON.parse(fs.readFileSync(TRACKER_PATH, 'utf-8'));
const missing = tracker.exercises.filter(e => e.hero_status === 'missing');
const batch = missing.slice(0, BATCH);

console.log(`\nGenerating ${batch.length} hero images (${missing.length} total missing)\n`);

const newEntries = [];
let lastSubmit = 0;

for (let i = 0; i < batch.length; i++) {
  const ex = batch[i];
  const prompt = buildPrompt(ex);

  if (!prompt) {
    console.log(`  [${i+1}/${batch.length}] SKIP ${ex.exercise_id} — no pose defined`);
    continue;
  }

  // Rate limit: 10s minimum between submissions
  const elapsed = Date.now() - lastSubmit;
  if (elapsed < 11000 && lastSubmit > 0) await sleep(11000 - elapsed);

  console.log(`  [${i+1}/${batch.length}] ${ex.exercise_id} (${ex.character})…`);

  try {
    lastSubmit = Date.now();
    const predId = await submitPrediction(prompt);
    const outputUrl = await pollPrediction(predId);
    const url = Array.isArray(outputUrl) ? outputUrl[0] : outputUrl;

    const filename = `exercise-${ex.exercise_id.replace(/_/g, '-')}-hero.jpg`;
    const dest = path.join(PUBLIC_DIR, filename);
    await downloadImage(url, dest);

    const heroPath = `/${filename}`;
    updateTracker(tracker, ex.exercise_id, heroPath);
    newEntries.push([ex.exercise_id, heroPath]);

    // Save tracker after each success (so crashes don't lose progress)
    fs.writeFileSync(TRACKER_PATH, JSON.stringify(tracker, null, 2));

    console.log(`    ✓ saved ${filename}`);
  } catch (err) {
    console.error(`    ✗ ${ex.exercise_id}: ${err.message}`);
  }
}

// Update heroImages.ts with all new entries
if (newEntries.length > 0) {
  updateHeroImages(newEntries);
  console.log(`\nUpdated heroImages.ts with ${newEntries.length} new entries.`);
}

const remaining = tracker.exercises.filter(e => e.hero_status === 'missing').length;
console.log(`\nDone. ${newEntries.length} generated. ${remaining} still missing.\n`);
