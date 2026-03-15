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
  db_back_squat: '/exercise-db-back-squat-hero.jpg',
  kb_front_squat: '/exercise-kb-front-squat-hero.jpg',
  sumo_squat: '/exercise-sumo-squat-hero.jpg',
  split_squat: '/exercise-split-squat-hero.jpg',
  bulgarian_split_squat: '/exercise-bulgarian-split-squat-hero.jpg',
  forward_lunge: '/exercise-forward-lunge-hero.jpg',
  walking_lunge: '/exercise-walking-lunge-hero.jpg',
  lateral_lunge: '/exercise-lateral-lunge-hero.jpg',
  curtsy_lunge: '/exercise-curtsy-lunge-hero.jpg',
  step_up: '/exercise-step-up-hero.jpg',
  box_step_up: '/exercise-box-step-up-hero.jpg',
  glute_bridge: '/exercise-glute-bridge-hero.jpg',
  single_leg_glute_bridge: '/exercise-single-leg-glute-bridge-hero.jpg',
  hip_thrust: '/exercise-hip-thrust-hero.jpg',
  db_rdl: '/exercise-db-rdl-hero.jpg',
  single_leg_rdl: '/exercise-single-leg-rdl-hero.jpg',
  kb_deadlift: '/exercise-kb-deadlift-hero.jpg',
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
  overhead_tricep_extension: '/exercise-overhead-tricep-extension-hero.jpg',
  close_grip_press: '/exercise-close-grip-press-hero.jpg',
  pull_up: '/exercise-pull-up-hero.jpg',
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
