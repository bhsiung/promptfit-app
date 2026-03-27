/**
 * Workout Renderer — Image Asset Mapping (v5)
 *
 * 4-slot responsive image system:
 *   md_1x  → 300px  (library cards / detail / player mobile, standard)
 *   md_2x  → 600px  (library cards / detail / player mobile, retina)
 *   lg_1x  → 512px  (player desktop, standard)
 *   lg_2x  → 1024px (player desktop, retina)
 *
 * Source PNGs live in assets/exercises/ (1024×1024, git-tracked, NOT deployed).
 * Generated WebP variants live in client/public/images/exercises/ (deployed).
 * Run `node tools/resize-frames.mjs` to regenerate.
 *
 * Unilateral exercises have separate left/right frame variants.
 * Non-unilateral exercises have a single neutral frame set.
 */

const IMG = '/images/exercises';

export interface ExerciseFrameSet {
  md_1x: string;   // 300px
  md_2x: string;   // 600px
  lg_1x: string;   // 512px
  lg_2x: string;   // 1024px
}

export interface ExerciseFramePair {
  frame1: ExerciseFrameSet;
  frame2: ExerciseFrameSet;
}

/** Bilateral exercise: one neutral frame pair */
export interface BilateralFrames {
  kind: 'bilateral';
  neutral: ExerciseFramePair;
  isPlaceholder: boolean;
}

/** Unilateral exercise: separate left and right frame pairs */
export interface UnilateralFrames {
  kind: 'unilateral';
  left: ExerciseFramePair;
  right: ExerciseFramePair;
  isPlaceholder: boolean;
}

export type ExerciseFrames = BilateralFrames | UnilateralFrames;

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Build a 4-slot frame set from a base path: {id}_{side}_f{frame} */
function localSet(id: string, side: string, frame: number): ExerciseFrameSet {
  const b = `${IMG}/${id}_${side}_f${frame}`;
  return {
    md_1x: `${b}_300.webp`,
    md_2x: `${b}_600.webp`,
    lg_1x: `${b}_512.webp`,
    lg_2x: `${b}_1024.webp`,
  };
}

/** Build a bilateral frame pair (2 frames) */
function bilateralPair(id: string): ExerciseFramePair {
  return {
    frame1: localSet(id, 'bilateral', 1),
    frame2: localSet(id, 'bilateral', 2),
  };
}

/** Build a unilateral side pair (2 frames for one side) */
function unilateralSidePair(id: string, side: 'left' | 'right'): ExerciseFramePair {
  return {
    frame1: localSet(id, side, 1),
    frame2: localSet(id, side, 2),
  };
}

/** Build a single-frame entry (same image for both frames) */
function singleFramePair(id: string, side: string, frame: number): ExerciseFramePair {
  const fs = localSet(id, side, frame);
  return { frame1: fs, frame2: fs };
}

// ─── Bilateral exercises ────────────────────────────────────────────────────
const BILATERAL_REAL: Record<string, ExerciseFramePair> = {
  ab_rollout:                  bilateralPair('ab_rollout'),
  assisted_pull_up:            bilateralPair('assisted_pull_up'),
  band_pull_apart:             bilateralPair('band_pull_apart'),
  battle_rope_wave:            bilateralPair('battle_rope_wave'),
  bear_crawl:                  bilateralPair('bear_crawl'),
  bicep_curl:                  bilateralPair('bicep_curl'),
  bicycle_crunch:              singleFramePair('bicycle_crunch', 'bilateral', 2),
  bodyweight_squat:            bilateralPair('bodyweight_squat'),
  box_jump:                    bilateralPair('box_jump'),
  butt_kicks:                  bilateralPair('butt_kicks'),
  cable_crunch:                bilateralPair('cable_crunch'),
  calf_raise:                  bilateralPair('calf_raise'),
  close_grip_press:            bilateralPair('close_grip_press'),
  db_bench_press:              bilateralPair('db_bench_press'),
  db_floor_press:              bilateralPair('db_floor_press'),
  db_rdl:                      bilateralPair('db_rdl'),
  db_shoulder_press:           bilateralPair('db_shoulder_press'),
  db_thruster:                 bilateralPair('db_thruster'),
  dead_bug:                    bilateralPair('dead_bug'),
  decline_push_up:             bilateralPair('decline_push_up'),
  diamond_push_up:             bilateralPair('diamond_push_up'),
  dip:                         bilateralPair('dips'),
  farmer_carry:                bilateralPair('farmer_carry'),
  flutter_kick:                bilateralPair('flutter_kick'),
  front_raise:                 bilateralPair('front_raise'),
  goblet_squat:                bilateralPair('goblet_squat'),
  glute_bridge:                bilateralPair('glute_bridge'),
  hanging_knee_raise:          bilateralPair('hanging_knee_raise'),
  hanging_leg_raise:           bilateralPair('hanging_leg_raise'),
  dead_hang:                   singleFramePair('hanging_leg_raise', 'bilateral', 1),
  high_knees:                  bilateralPair('high_knees'),
  hip_thrust:                  bilateralPair('hip_thrust'),
  hollow_hold:                 bilateralPair('hollow_hold'),
  incline_db_press:            bilateralPair('incline_db_press'),
  incline_push_up:             bilateralPair('incline_push_up'),
  jump_rope:                   bilateralPair('jump_rope'),
  kb_clean:                    bilateralPair('kb_clean'),
  kb_front_squat:              bilateralPair('kb_front_squat'),
  kb_swing:                    bilateralPair('kb_swing'),
  lateral_raise:               bilateralPair('lateral_raise'),
  lying_leg_raise:             bilateralPair('lying_leg_raise'),
  mountain_climber:            bilateralPair('mountain_climber'),
  overhead_tricep_extension:   bilateralPair('overhead_tricep_extension'),
  pike_push_up:                bilateralPair('pike_push_up'),
  pull_up:                     bilateralPair('pull_up'),
  reverse_crunch:              bilateralPair('reverse_crunch'),
  rowing_machine:              bilateralPair('rowing_machine'),
  russian_twist:               bilateralPair('russian_twist'),
  skater_jump:                 bilateralPair('skater_jump'),
  sled_pull:                   bilateralPair('sled_pull'),
  sled_push:                   bilateralPair('sled_push'),
  squat_jump:                  bilateralPair('squat_jump'),
  sumo_deadlift:               bilateralPair('sumo_deadlift'),
  sumo_squat:                  bilateralPair('sumo_squat'),
  superman_hold:               bilateralPair('superman_hold'),
  toe_touch_crunch:            bilateralPair('toe_touch_crunch'),
  v_up:                        bilateralPair('v_up'),
  wall_sit:                    bilateralPair('wall_sit'),
  upright_row:              bilateralPair('upright_row'),
  hammer_curl:              bilateralPair('hammer_curl'),
  plank:                    bilateralPair('plank'),
  toes_to_bar:              bilateralPair('toes_to_bar'),
  rear_delt_raise:          bilateralPair('rear_delt_raise'),
  neutral_grip_pull_up:     bilateralPair('neutral_grip_pull_up'),
  tricep_dip:               bilateralPair('tricep_dip'),
  db_row:                   bilateralPair('db_row'),
  burpee:                   bilateralPair('burpee'),
  lat_pulldown:             bilateralPair('lat_pulldown'),
  clean_and_press:          bilateralPair('clean_and_press'),
  chin_up:                  bilateralPair('chin_up'),
  inverted_row:             bilateralPair('inverted_row'),
  scapular_pull_up:         bilateralPair('scapular_pull_up'),
  face_pull:                bilateralPair('face_pull'),
  push_up:                  bilateralPair('push_up'),
  band_lateral_walk:        bilateralPair('band_lateral_walk'),
  super_slow_jog:           bilateralPair('super_slow_jog'),
  jumping_jack:             bilateralPair('jumping_jack'),
  half_burpee:              bilateralPair('half_burpee'),
  // ─── DEPLOY_ANCHOR ─────────────────────────────────────────────────────────
};

// ─── Unilateral exercises ───────────────────────────────────────────────────
const UNILATERAL_REAL: Record<string, { left: ExerciseFramePair; right: ExerciseFramePair }> = {
  arnold_press:            { left: unilateralSidePair('arnold_press', 'left'),              right: unilateralSidePair('arnold_press', 'right') },
  bird_dog:                { left: singleFramePair('bird_dog', 'left', 1),               right: singleFramePair('bird_dog', 'bilateral', 1) },
  bulgarian_split_squat:   { left: unilateralSidePair('bulgarian_split_squat', 'left'),   right: unilateralSidePair('bulgarian_split_squat', 'right') },
  curtsy_lunge:            { left: unilateralSidePair('curtsy_lunge', 'left'),            right: unilateralSidePair('curtsy_lunge', 'right') },
  forward_lunge:           { left: unilateralSidePair('forward_lunge', 'left'),           right: unilateralSidePair('forward_lunge', 'right') },
  lateral_lunge:           { left: unilateralSidePair('lateral_lunge', 'left'),           right: unilateralSidePair('lateral_lunge', 'right') },
  lunge_jump:              { left: unilateralSidePair('lunge_jump', 'left'),              right: unilateralSidePair('lunge_jump', 'right') },
  reverse_lunge:           { left: unilateralSidePair('reverse_lunge', 'left'),           right: unilateralSidePair('reverse_lunge', 'right') },
  side_plank:              { left: singleFramePair('side_plank_reach', 'left', 1),        right: singleFramePair('side_plank_reach', 'right', 1) },
  side_plank_reach:        { left: unilateralSidePair('side_plank_reach', 'left'),        right: unilateralSidePair('side_plank_reach', 'right') },
  single_leg_calf_raise:   { left: unilateralSidePair('single_leg_calf_raise', 'left'),   right: unilateralSidePair('single_leg_calf_raise', 'right') },
  single_leg_glute_bridge: { left: unilateralSidePair('single_leg_glute_bridge', 'left'), right: unilateralSidePair('single_leg_glute_bridge', 'right') },
  single_leg_rdl:          { left: unilateralSidePair('single_leg_rdl', 'left'),          right: unilateralSidePair('single_leg_rdl', 'right') },
  step_up:                 { left: unilateralSidePair('step_up', 'left'),                 right: unilateralSidePair('step_up', 'right') },
  suitcase_carry:          { left: unilateralSidePair('suitcase_carry', 'left'),          right: unilateralSidePair('suitcase_carry', 'right') },
  walking_lunge:           { left: unilateralSidePair('walking_lunge', 'left'),           right: unilateralSidePair('walking_lunge', 'right') },
  woodchopper:             { left: unilateralSidePair('woodchopper', 'left'),             right: unilateralSidePair('woodchopper', 'right') },
  kb_snatch:                { left: unilateralSidePair('kb_snatch', 'left'),    right: unilateralSidePair('kb_snatch', 'right') },
  single_arm_db_row:        { left: unilateralSidePair('single_arm_db_row', 'left'),  right: unilateralSidePair('single_arm_db_row', 'right') },
  concentration_curl:       { left: unilateralSidePair('concentration_curl', 'left'), right: unilateralSidePair('concentration_curl', 'right') },
  // ─── UNILATERAL_DEPLOY_ANCHOR ──────────────────────────────────────────────
};

// ─── Placeholder-tracking set for unilateral exercises without real frames ──
const PLACEHOLDER_UNILATERAL = new Set<string>([]);

// ─── Fallback placeholder for bilateral exercises without real images ────────
const BILATERAL_PLACEHOLDER: ExerciseFramePair = bilateralPair('incline_push_up');

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Get animation frames for an exercise.
 * @param exerciseId  The exercise_id string
 * @param side        'left' | 'right' — only used for unilateral exercises
 */
export function getExerciseFrames(exerciseId: string, side?: 'left' | 'right'): ExerciseFrames {
  // Unilateral path
  if (UNILATERAL_REAL[exerciseId]) {
    const entry = UNILATERAL_REAL[exerciseId];
    const isPlaceholder = PLACEHOLDER_UNILATERAL.has(exerciseId);
    return {
      kind: 'unilateral',
      left: entry.left,
      right: entry.right,
      isPlaceholder,
      // Convenience: expose the active side's frames as neutral for backwards compat
      ...{ neutral: entry[side ?? 'left'] },
    } as UnilateralFrames;
  }

  // Bilateral path
  if (BILATERAL_REAL[exerciseId]) {
    return { kind: 'bilateral', neutral: BILATERAL_REAL[exerciseId], isPlaceholder: false };
  }

  // Fallback placeholder
  return { kind: 'bilateral', neutral: BILATERAL_PLACEHOLDER, isPlaceholder: true };
}

/**
 * Get the active frame pair for rendering — handles both bilateral and unilateral.
 * For unilateral exercises, pass the current side.
 */
export function getActiveFramePair(exerciseId: string, side?: 'left' | 'right'): ExerciseFramePair {
  const frames = getExerciseFrames(exerciseId, side);
  if (frames.kind === 'unilateral') {
    return frames[side ?? 'left'];
  }
  return frames.neutral;
}

// ─── Extra frames for exercises with > 2 animation frames ────────────────────
const EXTRA_FRAMES: Record<string, {
  neutral?: ExerciseFrameSet[];
  left?: ExerciseFrameSet[];
  right?: ExerciseFrameSet[];
}> = {
  dead_bug: {
    neutral: [
      localSet('dead_bug', 'bilateral', 3),
      localSet('dead_bug', 'bilateral', 4),
    ],
  },
  reverse_lunge: {
    left: [
      localSet('reverse_lunge', 'left', 3),
      localSet('reverse_lunge', 'left', 4),
    ],
    right: [
      localSet('reverse_lunge', 'right', 3),
      localSet('reverse_lunge', 'right', 4),
    ],
  },
  flutter_kick: {
    neutral: [
      localSet('flutter_kick', 'bilateral', 3),
      localSet('flutter_kick', 'bilateral', 4),
    ],
  },
  forward_lunge: {
    left: [
      localSet('forward_lunge', 'left', 3),
      localSet('forward_lunge', 'left', 4),
    ],
    right: [
      localSet('forward_lunge', 'right', 3),
      localSet('forward_lunge', 'right', 4),
    ],
  },
  walking_lunge: {
    left: [localSet('walking_lunge', 'left', 3)],
    right: [localSet('walking_lunge', 'right', 3)],
  },
  lateral_lunge: {
    left: [
      localSet('lateral_lunge', 'left', 3),
      localSet('lateral_lunge', 'left', 4),
    ],
    right: [
      localSet('lateral_lunge', 'right', 3),
      localSet('lateral_lunge', 'right', 4),
    ],
  },
  curtsy_lunge: {
    left: [
      localSet('curtsy_lunge', 'left', 3),
      localSet('curtsy_lunge', 'left', 4),
      localSet('curtsy_lunge', 'left', 5),
      localSet('curtsy_lunge', 'left', 6),
      localSet('curtsy_lunge', 'left', 7),
      localSet('curtsy_lunge', 'left', 8),
    ],
    right: [
      localSet('curtsy_lunge', 'right', 3),
      localSet('curtsy_lunge', 'right', 4),
      localSet('curtsy_lunge', 'right', 5),
      localSet('curtsy_lunge', 'right', 6),
      localSet('curtsy_lunge', 'right', 7),
      localSet('curtsy_lunge', 'right', 8),
    ],
  },
  skater_jump: {
    neutral: [
      localSet('skater_jump', 'bilateral', 3),
      localSet('skater_jump', 'bilateral', 4),
    ],
  },
  burpee: {
    neutral: [
      localSet('burpee', 'bilateral', 3),
      localSet('burpee', 'bilateral', 4),
      localSet('burpee', 'bilateral', 5),
    ],
  },
  clean_and_press: {
    neutral: [
      localSet('clean_and_press', 'bilateral', 3),
      localSet('clean_and_press', 'bilateral', 4),
      localSet('clean_and_press', 'bilateral', 5),
    ],
  },
  band_lateral_walk: {
    neutral: [
      localSet('band_lateral_walk', 'bilateral', 3),
      localSet('band_lateral_walk', 'bilateral', 4),
      localSet('band_lateral_walk', 'bilateral', 5),
      localSet('band_lateral_walk', 'bilateral', 6),
      localSet('band_lateral_walk', 'bilateral', 7),
      localSet('band_lateral_walk', 'bilateral', 8),
    ],
  },
  jumping_jack: {
    neutral: [
      localSet('jumping_jack', 'bilateral', 3),
      localSet('jumping_jack', 'bilateral', 4),
    ],
  },
  half_burpee: {
    neutral: [
      localSet('half_burpee', 'bilateral', 3),
      localSet('half_burpee', 'bilateral', 4),
    ],
  },
  mountain_climber: {
    neutral: [
      localSet('mountain_climber', 'bilateral', 3),
      localSet('mountain_climber', 'bilateral', 4),
    ],
  },
  // ─── EXTRA_FRAMES_DEPLOY_ANCHOR ──────────────────────────────────────────────
};

/**
 * Get all animation frames for an exercise as a flat array.
 * 2-frame exercises return [frame1, frame2]; 4-frame exercises return [f1,f2,f3,f4].
 */
export function getActiveFrames(exerciseId: string, side?: 'left' | 'right'): ExerciseFrameSet[] {
  const pair = getActiveFramePair(exerciseId, side);
  const base: ExerciseFrameSet[] = [pair.frame1, pair.frame2];
  const extra = EXTRA_FRAMES[exerciseId];
  if (!extra) return base;
  const extras = (side === 'left' || side === 'right')
    ? (extra[side] ?? extra.neutral)
    : (extra.neutral ?? extra.left ?? extra.right); // no side: neutral → left → right
  return extras ? [...base, ...extras] : base;
}

export function hasRealImage(exerciseId: string): boolean {
  return exerciseId in BILATERAL_REAL || exerciseId in UNILATERAL_REAL;
}

export function isUnilateralExercise(exerciseId: string): boolean {
  return exerciseId in UNILATERAL_REAL;
}

export const EXERCISES_WITH_IMAGES = [
  ...Object.keys(BILATERAL_REAL),
  ...Object.keys(UNILATERAL_REAL),
];

// Export raw maps for testing
export const BILATERAL_IMAGES = BILATERAL_REAL;
export const UNILATERAL_IMAGES = UNILATERAL_REAL;
