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
