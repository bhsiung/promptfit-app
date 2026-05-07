/**
 * heroImages — hero image paths and character selection for exercise detail pages
 *
 * Character rule (for nano-banana-2 generation prompts):
 *   upper body (push / pull) → male character
 *   lower body / core / conditioning → female character
 *
 * Hero image fallback:
 *   All exercises without a generated hero use HERO_FALLBACK (reverse_lunge).
 *   As images are generated and marked "done" in hero-images-tracker.json,
 *   add them to HERO_IMAGE_MAP below.
 */

import type { ExerciseCategory } from './exercises';

export type HeroCharacter = 'male' | 'female';

export const HERO_FALLBACK = '/exercise-reverse-lunge-hero.jpg';

/** Map of exercise_id → public image path. Add entries here as images are generated. */
export const HERO_IMAGE_MAP: Record<string, string> = {





  reverse_lunge: '/exercise-reverse-lunge-hero.jpg',
  bodyweight_squat: '/exercise-bodyweight-squat-hero.jpg',
  goblet_squat: '/exercise-goblet-squat-hero.jpg',
  kb_front_squat: '/exercise-kb-front-squat-hero.jpg',
  sumo_squat: '/exercise-sumo-squat-hero.jpg',
  bulgarian_split_squat: '/exercise-bulgarian-split-squat-hero.jpg',
  forward_lunge: '/exercise-forward-lunge-hero.jpg',
  walking_lunge: '/exercise-walking-lunge-hero.jpg',
  lateral_lunge: '/exercise-lateral-lunge-hero.jpg',
  curtsy_lunge: '/exercise-curtsy-lunge-hero.jpg',
  step_up: '/exercise-step-up-hero.jpg',
  glute_bridge: '/exercise-glute-bridge-hero.jpg',
  single_leg_glute_bridge: '/exercise-single-leg-glute-bridge-hero.jpg',
  hip_thrust: '/exercise-hip-thrust-hero.jpg',
  db_rdl: '/exercise-db-rdl-hero.jpg',
  single_leg_rdl: '/exercise-single-leg-rdl-hero.jpg',
  sumo_deadlift: '/exercise-sumo-deadlift-hero.jpg',
  calf_raise: '/exercise-calf-raise-hero.jpg',
  single_leg_calf_raise: '/exercise-single-leg-calf-raise-hero.jpg',
  wall_sit: '/exercise-wall-sit-hero.jpg',
  kb_swing: '/exercise-kb-swing-hero.jpg',
  push_up: '/exercise-push-up-hero.jpg',
  incline_push_up: '/exercise-incline-push-up-hero.jpg',
  decline_push_up: '/exercise-decline-push-up-hero.jpg',
  diamond_push_up: '/exercise-diamond-push-up-hero.jpg',
  db_floor_press: '/exercise-db-floor-press-hero.jpg',
  db_bench_press: '/exercise-db-bench-press-hero.jpg',
  incline_db_press: '/exercise-incline-db-press-hero.jpg',
  db_shoulder_press: '/exercise-db-shoulder-press-hero.jpg',
  arnold_press: '/exercise-arnold-press-hero.jpg',
  lateral_raise: '/exercise-lateral-raise-hero.jpg',
  front_raise: '/exercise-front-raise-hero.jpg',
  pike_push_up: '/exercise-pike-push-up-hero.jpg',
  tricep_dip: '/exercise-tricep-dip-hero.jpg',
  dip: '/exercise-dip-hero.jpg',
  overhead_tricep_extension: '/exercise-overhead-tricep-extension-hero.jpg',
  close_grip_press: '/exercise-close-grip-press-hero.jpg',
  pull_up: '/exercise-pull-up-hero.jpg',
  chin_up: '/exercise-chin-up-hero.jpg',
  neutral_grip_pull_up: '/exercise-neutral-grip-pull-up-hero.jpg',
  assisted_pull_up: '/exercise-assisted-pull-up-hero.jpg',
  inverted_row: '/exercise-inverted-row-hero.jpg',
  db_row: '/exercise-db-row-hero.jpg',
  single_arm_db_row: '/exercise-single-arm-db-row-hero.jpg',
  renegade_row: '/exercise-renegade-row-hero.jpg',
  face_pull: '/exercise-face-pull-hero.jpg',
  rear_delt_raise: '/exercise-rear-delt-raise-hero.jpg',
  hammer_curl: '/exercise-hammer-curl-hero.jpg',
  bicep_curl: '/exercise-bicep-curl-hero.jpg',
  concentration_curl: '/exercise-concentration-curl-hero.jpg',
  upright_row: '/exercise-upright-row-hero.jpg',
  lat_pulldown: '/exercise-lat-pulldown-hero.jpg',
  band_pull_apart: '/exercise-band-pull-apart-hero.jpg',
  dead_hang: '/exercise-dead-hang-hero.jpg',
  scapular_pull_up: '/exercise-scapular-pull-up-hero.jpg',
  plank: '/exercise-plank-hero.jpg',
  side_plank: '/exercise-side-plank-hero.jpg',
  hollow_hold: '/exercise-hollow-hold-hero.jpg',
  dead_bug: '/exercise-dead-bug-hero.jpg',
  hanging_leg_raise: '/exercise-hanging-leg-raise-hero.jpg',
  toes_to_bar: '/exercise-toes-to-bar-hero.jpg',
  hanging_knee_raise: '/exercise-hanging-knee-raise-hero.jpg',
  lying_leg_raise: '/exercise-lying-leg-raise-hero.jpg',
  reverse_crunch: '/exercise-reverse-crunch-hero.jpg',
  russian_twist: '/exercise-russian-twist-hero.jpg',
  bicycle_crunch: '/exercise-bicycle-crunch-hero.jpg',
  mountain_climber: '/exercise-mountain-climber-hero.jpg',
  v_up: '/exercise-v-up-hero.jpg',
  toe_touch_crunch: '/exercise-toe-touch-crunch-hero.jpg',
  side_plank_reach: '/exercise-side-plank-reach-hero.jpg',
  burpee: '/exercise-burpee-hero.jpg',
  lunge_jump: '/exercise-lunge-jump-hero.jpg',
  skater_jump: '/exercise-skater-jump-hero.jpg',
  box_jump: '/exercise-box-jump-hero.jpg',
  high_knees: '/exercise-high-knees-hero.jpg',
  butt_kicks: '/exercise-butt-kicks-hero.jpg',
  battle_rope_wave: '/exercise-battle-rope-wave-hero.jpg',
  kb_snatch: '/exercise-kb-snatch-hero.jpg',
  clean_and_press: '/exercise-clean-and-press-hero.jpg',
  farmer_carry: '/exercise-farmer-carry-hero.jpg',
  suitcase_carry: '/exercise-suitcase-carry-hero.jpg',
  bear_crawl: '/exercise-bear-crawl-hero.jpg',

  sled_push: '/exercise-sled-push-hero.jpg',
  sled_pull: '/exercise-sled-pull-hero.jpg',
  rowing_machine: '/exercise-rowing-machine-hero.jpg',
  jump_rope: '/exercise-jump-rope-hero.jpg',
  flutter_kick: '/exercise-flutter-kick-hero.jpg',
  ab_rollout: '/exercise-ab-rollout-hero.jpg',
  cable_crunch: '/exercise-cable-crunch-hero.jpg',
  bird_dog: '/exercise-bird-dog-hero.jpg',
  superman_hold: '/exercise-superman-hold-hero.jpg',
  woodchopper: '/exercise-woodchopper-hero.jpg',
  squat_jump: '/exercise-squat-jump-hero.jpg',
  kb_clean: '/exercise-kb-clean-hero.jpg',
  db_thruster: '/exercise-db-thruster-hero.jpg',
  super_slow_jog: '/exercise-super-slow-jog-hero.jpg',
  jumping_jack: '/exercise-jumping-jack-hero.jpg',
  half_burpee: '/exercise-half-burpee-hero.jpg',
  band_lateral_walk: '/exercise-band-lateral-walk-hero.jpg',

  // stretch — lower body (Run #034)
  standing_quad_stretch: '/exercise-standing-quad-stretch-hero.jpg',
  standing_forward_fold: '/exercise-standing-forward-fold-hero.jpg',
  pigeon_pose: '/exercise-pigeon-pose-hero.jpg',
  figure_4_stretch: '/exercise-figure-4-stretch-hero.jpg',
  butterfly_stretch: '/exercise-butterfly-stretch-hero.jpg',
  low_lunge_stretch: '/exercise-low-lunge-stretch-hero.jpg',
  wall_calf_stretch: '/exercise-wall-calf-stretch-hero.jpg',
  seated_hamstring_stretch: '/exercise-seated-hamstring-stretch-hero.jpg',
  // stretch — upper / cervical / wrist (Run #035)
  cross_body_shoulder: '/exercise-cross-body-shoulder-hero.jpg',
  overhead_triceps: '/exercise-overhead-triceps-hero.jpg',
  wall_biceps: '/exercise-wall-biceps-hero.jpg',
  wrist_flexor: '/exercise-wrist-flexor-hero.jpg',
  neck_side: '/exercise-neck-side-hero.jpg',
  thread_the_needle: '/exercise-thread-the-needle-hero.jpg',
  eagle_arms: '/exercise-eagle-arms-hero.jpg',
  side_lat: '/exercise-side-lat-hero.jpg',
  gomukhasana_arms: '/exercise-gomukhasana-arms-hero.jpg',
  // Run #035 re-introduced
  doorway_chest: '/exercise-doorway-chest-hero.jpg',
  // Run #036 — core / spine static (6)
  cobra_pose: '/exercise-cobra-pose-hero.jpg',
  seated_spinal_twist: '/exercise-seated-spinal-twist-hero.jpg',
  child_pose: '/exercise-child-pose-hero.jpg',
  knee_to_chest: '/exercise-knee-to-chest-hero.jpg',
  side_bend: '/exercise-side-bend-hero.jpg',
  happy_baby: '/exercise-happy-baby-hero.jpg',
  // Run #037 — dynamic flow (4)
  cat_cow: '/exercise-cat-cow-hero.jpg',
  downward_dog_to_updog: '/exercise-downward-dog-to-updog-hero.jpg',
  worlds_greatest_stretch: '/exercise-worlds-greatest-stretch-hero.jpg',
  windmill: '/exercise-windmill-hero.jpg',
};

/** Returns the hero image path for an exercise, falling back to HERO_FALLBACK. */
export function getExerciseHeroImage(exerciseId: string): string {
  return HERO_IMAGE_MAP[exerciseId] ?? HERO_FALLBACK;
}

/**
 * Returns the character to use when generating a hero image for this category.
 * Used by scripts/generate-heroes.mjs when building nano-banana-2 prompts.
 */
export function getExerciseCharacter(category: ExerciseCategory): HeroCharacter {
  return category === 'push' || category === 'pull' ? 'male' : 'female';
}
