/**
 * Workout Renderer — Image Asset Mapping (v6, N-frame)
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
 * Each exercise (or unilateral side) maps to a FrameList — an array of 1..N
 * ExerciseFrameSets. Length 1 = still image (no animation cycling). Length N
 * = animated, cycle through frames.
 */

const IMG = '/images/exercises';

export interface ExerciseFrameSet {
  md_1x: string;   // 300px
  md_2x: string;   // 600px
  lg_1x: string;   // 512px
  lg_2x: string;   // 1024px
}

/** N-frame list. length=1 = still image, length>1 = animated. */
export type FrameList = ExerciseFrameSet[];

/** Bilateral exercise: one neutral frame list */
export interface BilateralFrames {
  kind: 'bilateral';
  neutral: FrameList;
  isPlaceholder: boolean;
}

/** Unilateral exercise: separate left and right frame lists */
export interface UnilateralFrames {
  kind: 'unilateral';
  left: FrameList;
  right: FrameList;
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

/**
 * Build a frame list. Pass a number N for sequential f1..fN, or an explicit
 * index array for non-sequential cases (still images, piggybacks).
 */
function frames(id: string, side: string, n: number | number[]): FrameList {
  const indices = typeof n === 'number'
    ? Array.from({ length: n }, (_, i) => i + 1)
    : n;
  return indices.map(i => localSet(id, side, i));
}

// ─── Bilateral exercises ────────────────────────────────────────────────────
const BILATERAL_REAL: Record<string, FrameList> = {
  ab_rollout:                  frames('ab_rollout', 'bilateral', 2),
  assisted_pull_up:            frames('assisted_pull_up', 'bilateral', 2),
  band_pull_apart:             frames('band_pull_apart', 'bilateral', 2),
  battle_rope_wave:            frames('battle_rope_wave', 'bilateral', 2),
  bear_crawl:                  frames('bear_crawl', 'bilateral', 2),
  bicep_curl:                  frames('bicep_curl', 'bilateral', 2),
  bicycle_crunch:              frames('bicycle_crunch', 'bilateral', [2]), // still
  bodyweight_squat:            frames('bodyweight_squat', 'bilateral', 2),
  box_jump:                    frames('box_jump', 'bilateral', 2),
  butt_kicks:                  frames('butt_kicks', 'bilateral', 2),
  cable_crunch:                frames('cable_crunch', 'bilateral', 2),
  calf_raise:                  frames('calf_raise', 'bilateral', 2),
  close_grip_press:            frames('close_grip_press', 'bilateral', 2),
  db_bench_press:              frames('db_bench_press', 'bilateral', 2),
  db_floor_press:              frames('db_floor_press', 'bilateral', 2),
  db_rdl:                      frames('db_rdl', 'bilateral', 2),
  db_shoulder_press:           frames('db_shoulder_press', 'bilateral', 2),
  db_thruster:                 frames('db_thruster', 'bilateral', 2),
  dead_bug:                    frames('dead_bug', 'bilateral', 4),
  decline_push_up:             frames('decline_push_up', 'bilateral', 2),
  diamond_push_up:             frames('diamond_push_up', 'bilateral', 2),
  dip:                         frames('dips', 'bilateral', 2),
  farmer_carry:                frames('farmer_carry', 'bilateral', [1]), // still (f1==f2 on disk)
  flutter_kick:                frames('flutter_kick', 'bilateral', 4),
  front_raise:                 frames('front_raise', 'bilateral', 2),
  goblet_squat:                frames('goblet_squat', 'bilateral', 2),
  glute_bridge:                frames('glute_bridge', 'bilateral', 2),
  hanging_knee_raise:          frames('hanging_knee_raise', 'bilateral', 2),
  hanging_leg_raise:           frames('hanging_leg_raise', 'bilateral', 2),
  dead_hang:                   frames('hanging_leg_raise', 'bilateral', [1]), // still, piggyback
  high_knees:                  frames('high_knees', 'bilateral', 2),
  hip_thrust:                  frames('hip_thrust', 'bilateral', 2),
  hollow_hold:                 frames('hollow_hold', 'bilateral', [1]), // still (f1==f2 on disk)
  incline_db_press:            frames('incline_db_press', 'bilateral', 2),
  incline_push_up:             frames('incline_push_up', 'bilateral', 2),
  jump_rope:                   frames('jump_rope', 'bilateral', 2),
  kb_clean:                    frames('kb_clean', 'bilateral', 2),
  kb_front_squat:              frames('kb_front_squat', 'bilateral', 2),
  kb_swing:                    frames('kb_swing', 'bilateral', 2),
  lateral_raise:               frames('lateral_raise', 'bilateral', 2),
  lying_leg_raise:             frames('lying_leg_raise', 'bilateral', 2),
  mountain_climber:            frames('mountain_climber', 'bilateral', 4),
  overhead_tricep_extension:   frames('overhead_tricep_extension', 'bilateral', 2),
  pike_push_up:                frames('pike_push_up', 'bilateral', 2),
  pull_up:                     frames('pull_up', 'bilateral', 2),
  reverse_crunch:              frames('reverse_crunch', 'bilateral', 2),
  rowing_machine:              frames('rowing_machine', 'bilateral', [1]), // still (f1==f2 on disk)
  russian_twist:               frames('russian_twist', 'bilateral', 2),
  skater_jump:                 frames('skater_jump', 'bilateral', 4),
  sled_pull:                   frames('sled_pull', 'bilateral', [1]), // still (f1==f2 on disk)
  sled_push:                   frames('sled_push', 'bilateral', [1]), // still (f1==f2 on disk)
  squat_jump:                  frames('squat_jump', 'bilateral', 2),
  sumo_deadlift:               frames('sumo_deadlift', 'bilateral', 2),
  sumo_squat:                  frames('sumo_squat', 'bilateral', 2),
  superman_hold:               frames('superman_hold', 'bilateral', 2),
  toe_touch_crunch:            frames('toe_touch_crunch', 'bilateral', 2),
  v_up:                        frames('v_up', 'bilateral', 2),
  wall_sit:                    frames('wall_sit', 'bilateral', [1]), // still (f1==f2 on disk)
  upright_row:                 frames('upright_row', 'bilateral', 2),
  hammer_curl:                 frames('hammer_curl', 'bilateral', 2),
  plank:                       frames('plank', 'bilateral', [1]), // still (f1==f2 on disk)
  toes_to_bar:                 frames('toes_to_bar', 'bilateral', 2),
  rear_delt_raise:             frames('rear_delt_raise', 'bilateral', 2),
  neutral_grip_pull_up:        frames('neutral_grip_pull_up', 'bilateral', 2),
  tricep_dip:                  frames('tricep_dip', 'bilateral', 2),
  db_row:                      frames('db_row', 'bilateral', 2),
  burpee:                      frames('burpee', 'bilateral', 5),
  lat_pulldown:                frames('lat_pulldown', 'bilateral', 2),
  clean_and_press:             frames('clean_and_press', 'bilateral', 5),
  chin_up:                     frames('chin_up', 'bilateral', 2),
  inverted_row:                frames('inverted_row', 'bilateral', 2),
  scapular_pull_up:            frames('scapular_pull_up', 'bilateral', 2),
  face_pull:                   frames('face_pull', 'bilateral', 2),
  push_up:                     frames('push_up', 'bilateral', 2),
  band_lateral_walk:           frames('band_lateral_walk', 'bilateral', 8),
  super_slow_jog:              frames('super_slow_jog', 'bilateral', 2),
  jumping_jack:                frames('jumping_jack', 'bilateral', 4),
  half_burpee:                 frames('half_burpee', 'bilateral', 4),
  standing_forward_fold:       frames('standing_forward_fold', 'bilateral', [1]), // still
  butterfly_stretch:           frames('butterfly_stretch', 'bilateral', [1]),     // still
  // Run #036 — core/spine static stretches (single_frame, F1=F2)
  cobra_pose:               frames('cobra_pose', 'bilateral', [1]),       // still
  child_pose:               frames('child_pose', 'bilateral', [1]),       // still
  knee_to_chest:            frames('knee_to_chest', 'bilateral', [1]),    // still
  happy_baby:               frames('happy_baby', 'bilateral', [1]),       // still
  // Run #037 — dynamic flow stretches (multi-frame)
  cat_cow:                  frames('cat_cow', 'bilateral', 2),
  downward_dog_to_updog:    frames('downward_dog_to_updog', 'bilateral', 2),
  windmill:                 frames('windmill', 'bilateral', [1, 3, 2, 3]), // 4-step cycle: F1 (twist L) → F3 (T-pose) → F2 (twist R) → F3 (T-pose)
  doorway_chest:            frames('doorway_chest', 'bilateral', [1]),    // still — Run #035 re-introduced as bilateral 90/90
  // ─── DEPLOY_ANCHOR ─────────────────────────────────────────────────────────
};

// ─── Unilateral exercises ───────────────────────────────────────────────────
const UNILATERAL_REAL: Record<string, { left: FrameList; right: FrameList }> = {
  arnold_press: {
    left:  frames('arnold_press', 'left', 2),
    right: frames('arnold_press', 'right', 2),
  },
  bird_dog: {
    left:  frames('bird_dog', 'left', [1]),       // still
    right: frames('bird_dog', 'bilateral', [1]),  // still, piggyback
  },
  bulgarian_split_squat: {
    left:  frames('bulgarian_split_squat', 'left',  [1]), // still (f1==f2 on disk)
    right: frames('bulgarian_split_squat', 'right', [1]), // still (f1==f2 on disk)
  },
  curtsy_lunge: {
    left:  frames('curtsy_lunge', 'left', 8),
    right: frames('curtsy_lunge', 'right', 8),
  },
  forward_lunge: {
    left:  frames('forward_lunge', 'left', 4),
    right: frames('forward_lunge', 'right', 4),
  },
  lateral_lunge: {
    left:  frames('lateral_lunge', 'left', 4),
    right: frames('lateral_lunge', 'right', 4),
  },
  lunge_jump: {
    left:  frames('lunge_jump', 'left', 2),
    right: frames('lunge_jump', 'right', 2),
  },
  reverse_lunge: {
    left:  frames('reverse_lunge', 'left', 4),
    right: frames('reverse_lunge', 'right', 4),
  },
  side_plank: {
    left:  frames('side_plank_reach', 'left',  [1]), // still, piggyback
    right: frames('side_plank_reach', 'right', [1]), // still, piggyback
  },
  side_plank_reach: {
    left:  frames('side_plank_reach', 'left', 2),
    right: frames('side_plank_reach', 'right', 2),
  },
  single_leg_calf_raise: {
    left:  frames('single_leg_calf_raise', 'left', 2),
    right: frames('single_leg_calf_raise', 'right', 2),
  },
  single_leg_glute_bridge: {
    left:  frames('single_leg_glute_bridge', 'left', 2),
    right: frames('single_leg_glute_bridge', 'right', 2),
  },
  single_leg_rdl: {
    left:  frames('single_leg_rdl', 'left', 2),
    right: frames('single_leg_rdl', 'right', 2),
  },
  step_up: {
    left:  frames('step_up', 'left', 2),
    right: frames('step_up', 'right', 2),
  },
  suitcase_carry: {
    left:  frames('suitcase_carry', 'left',  [1]), // still (f1==f2 on disk)
    right: frames('suitcase_carry', 'right', [1]), // still (f1==f2 on disk)
  },
  walking_lunge: {
    left:  frames('walking_lunge', 'left', 3),
    right: frames('walking_lunge', 'right', 3),
  },
  woodchopper: {
    left:  frames('woodchopper', 'left', 2),
    right: frames('woodchopper', 'right', 2),
  },
  kb_snatch: {
    left:  frames('kb_snatch', 'left', 2),
    right: frames('kb_snatch', 'right', 2),
  },
  single_arm_db_row: {
    left:  frames('single_arm_db_row', 'left', 2),
    right: frames('single_arm_db_row', 'right', 2),
  },
  concentration_curl: {
    left:  frames('concentration_curl', 'left', 2),
    right: frames('concentration_curl', 'right', 2),
  },
  standing_quad_stretch: {
    left:  frames('standing_quad_stretch', 'left',  [1]), // still
    right: frames('standing_quad_stretch', 'right', [1]),
  },
  pigeon_pose: {
    left:  frames('pigeon_pose', 'left',  [1]), // still
    right: frames('pigeon_pose', 'right', [1]),
  },
  figure_4_stretch: {
    left:  frames('figure_4_stretch', 'left',  [1]), // still
    right: frames('figure_4_stretch', 'right', [1]),
  },
  low_lunge_stretch: {
    left:  frames('low_lunge_stretch', 'left',  [1]), // still
    right: frames('low_lunge_stretch', 'right', [1]),
  },
  wall_calf_stretch: {
    left:  frames('wall_calf_stretch', 'left',  [1]), // still
    right: frames('wall_calf_stretch', 'right', [1]),
  },
  seated_hamstring_stretch: {
    left:  frames('seated_hamstring_stretch', 'left',  [1]), // still
    right: frames('seated_hamstring_stretch', 'right', [1]),
  },
  cross_body_shoulder:      { left: frames('cross_body_shoulder', 'left',    [1]), right: frames('cross_body_shoulder', 'right',    [1]) },  // still
  overhead_triceps:         { left: frames('overhead_triceps', 'left',       [1]), right: frames('overhead_triceps', 'right',       [1]) },  // still
  wall_biceps:              { left: frames('wall_biceps', 'left',            [1]), right: frames('wall_biceps', 'right',            [1]) },  // still
  wrist_flexor:             { left: frames('wrist_flexor', 'left',           [1]), right: frames('wrist_flexor', 'right',           [1]) },  // still
  neck_side:                { left: frames('neck_side', 'left',              [1]), right: frames('neck_side', 'right',              [1]) },  // still
  thread_the_needle:        { left: frames('thread_the_needle', 'left',      [1]), right: frames('thread_the_needle', 'right',      [1]) },  // still
  eagle_arms:               { left: frames('eagle_arms', 'left',             [1]), right: frames('eagle_arms', 'right',             [1]) },  // still
  side_lat:                 { left: frames('side_lat', 'left',               [1]), right: frames('side_lat', 'right',               [1]) },  // still
  gomukhasana_arms:         { left: frames('gomukhasana_arms', 'left',       [1]), right: frames('gomukhasana_arms', 'right',       [1]) },  // still
  // Run #036 unilateral static (single_frame)
  seated_spinal_twist:      { left: frames('seated_spinal_twist', 'left', [1]),    right: frames('seated_spinal_twist', 'right', [1]) },     // still
  side_bend:                { left: frames('side_bend', 'left', [1]),               right: frames('side_bend', 'right', [1]) },               // still
  // Run #037 unilateral 2-frame
  worlds_greatest_stretch:  { left: frames('worlds_greatest_stretch', 'left', 2),  right: frames('worlds_greatest_stretch', 'right', 2) },
  // ─── UNILATERAL_DEPLOY_ANCHOR ──────────────────────────────────────────────
};

// ─── Placeholder-tracking set for unilateral exercises without real frames ──
const PLACEHOLDER_UNILATERAL = new Set<string>([]);

// ─── Fallback placeholder for bilateral exercises without real images ────────
const BILATERAL_PLACEHOLDER: FrameList = frames('incline_push_up', 'bilateral', 2);

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Get animation frames metadata for an exercise.
 * @param exerciseId  The exercise_id string
 * @param side        'left' | 'right' — only used for unilateral exercises
 */
export function getExerciseFrames(exerciseId: string, side?: 'left' | 'right'): ExerciseFrames {
  if (UNILATERAL_REAL[exerciseId]) {
    const entry = UNILATERAL_REAL[exerciseId];
    return {
      kind: 'unilateral',
      left: entry.left,
      right: entry.right,
      isPlaceholder: PLACEHOLDER_UNILATERAL.has(exerciseId),
    };
  }

  if (BILATERAL_REAL[exerciseId]) {
    return { kind: 'bilateral', neutral: BILATERAL_REAL[exerciseId], isPlaceholder: false };
  }

  return { kind: 'bilateral', neutral: BILATERAL_PLACEHOLDER, isPlaceholder: true };
}

/**
 * Get the active frame list for an exercise. For unilateral, defaults to left.
 * Returns length 1..N. length=1 means still image (no cycling).
 */
export function getActiveFrames(exerciseId: string, side?: 'left' | 'right'): FrameList {
  const meta = getExerciseFrames(exerciseId, side);
  if (meta.kind === 'unilateral') {
    return meta[side ?? 'left'];
  }
  return meta.neutral;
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
