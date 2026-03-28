/**
 * Unit tests for preset workouts data
 */

import { describe, it, expect } from 'vitest';
import { PRESET_WORKOUTS, PROGRAM_CATEGORIES, getProgramCardImage } from './presetWorkouts';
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

  describe('getProgramCardImage', () => {
    it('returns src1x and src2x paths based on middle step exercise_id', () => {
      const workout = PRESET_WORKOUTS[0]; // 6 steps → midIdx = 3
      const result = getProgramCardImage(workout);
      const midIdx = Math.floor(workout.steps.length / 2);
      const expectedId = workout.steps[midIdx].exercise_id;
      expect(result.src1x).toBe(`/images/programs/${expectedId}_456.webp`);
      expect(result.src2x).toBe(`/images/programs/${expectedId}_912.webp`);
    });

    it('works for workouts with odd number of steps', () => {
      // Find a workout with odd steps count
      const oddWorkout = PRESET_WORKOUTS.find(w => w.steps.length % 2 === 1);
      if (!oddWorkout) return; // skip if none exist
      const result = getProgramCardImage(oddWorkout);
      expect(result.src1x).toMatch(/^\/images\/programs\/\w+_456\.webp$/);
      expect(result.src2x).toMatch(/^\/images\/programs\/\w+_912\.webp$/);
    });

    it('returns valid webp paths for every preset', () => {
      for (const w of PRESET_WORKOUTS) {
        const result = getProgramCardImage(w);
        expect(result.src1x).toMatch(/\.webp$/);
        expect(result.src2x).toMatch(/\.webp$/);
      }
    });
  });
});
