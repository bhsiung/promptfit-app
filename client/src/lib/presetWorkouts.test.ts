/**
 * Unit tests for preset workouts data
 */

import { describe, it, expect } from 'vitest';
import { PRESET_WORKOUTS, PROGRAM_CATEGORIES } from './presetWorkouts';
import { validateWorkoutPlan } from './workoutSchema';

describe('presetWorkouts', () => {
  it('has at least 12 preset workouts', () => {
    expect(PRESET_WORKOUTS.length).toBeGreaterThanOrEqual(12);
  });

  it.each(PRESET_WORKOUTS.map((w, i) => [w.title, w, i] as const))(
    '%s validates against workout schema',
    (_title, workout) => {
      const result = validateWorkoutPlan(workout);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    },
  );

  it('every preset has required metadata fields', () => {
    for (const w of PRESET_WORKOUTS) {
      expect(w.tag).toBeTruthy();
      // emoji is deprecated — no longer required
      expect(w.equipment).toBeTruthy();
      expect(w.duration).toBeTruthy();
      expect(w.difficulty).toBeTruthy();
      expect(w.title).toBeTruthy();
      expect(w.description).toBeTruthy();
      expect(w.category).toBeTruthy();
      expect(w.steps.length).toBeGreaterThan(0);
    }
  });

  it('titles are unique', () => {
    const titles = PRESET_WORKOUTS.map(w => w.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('every category has at least 2 workouts', () => {
    for (const cat of PROGRAM_CATEGORIES) {
      const count = PRESET_WORKOUTS.filter(w => w.category === cat.key).length;
      expect(count, `${cat.key} has ${count} workouts`).toBeGreaterThanOrEqual(2);
    }
  });

  it('the original sample plan (Lower Body) is still included', () => {
    const lowerBody = PRESET_WORKOUTS.find(w => w.title === '30-Min Kettlebell + Dumbbell Leg Builder');
    expect(lowerBody).toBeDefined();
    expect(lowerBody!.category).toBe('lower');
    expect(lowerBody!.steps).toHaveLength(6);
  });

  it('every preset category is a valid PROGRAM_CATEGORIES key', () => {
    const validKeys = PROGRAM_CATEGORIES.map(c => c.key);
    for (const w of PRESET_WORKOUTS) {
      expect(validKeys).toContain(w.category);
    }
  });
});
