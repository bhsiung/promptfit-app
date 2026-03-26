/**
 * Unit tests for preset workouts data
 */

import { describe, it, expect } from 'vitest';
import { PRESET_WORKOUTS, type PresetWorkout } from './presetWorkouts';
import { validateWorkoutPlan } from './workoutSchema';

describe('presetWorkouts', () => {
  it('has exactly 4 preset workouts', () => {
    expect(PRESET_WORKOUTS).toHaveLength(4);
  });

  it.each(PRESET_WORKOUTS.map((w, i) => [w.tag, w, i] as const))(
    '%s validates against workout schema',
    (_tag, workout) => {
      const result = validateWorkoutPlan(workout);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    },
  );

  it('every preset has required metadata fields', () => {
    for (const w of PRESET_WORKOUTS) {
      expect(w.tag).toBeTruthy();
      expect(w.emoji).toBeTruthy();
      expect(w.equipment).toBeTruthy();
      expect(w.duration).toBeTruthy();
      expect(w.difficulty).toBeTruthy();
      expect(w.title).toBeTruthy();
      expect(w.description).toBeTruthy();
      expect(w.steps.length).toBeGreaterThan(0);
    }
  });

  it('tags are unique', () => {
    const tags = PRESET_WORKOUTS.map((w) => w.tag);
    expect(new Set(tags).size).toBe(tags.length);
  });

  it('the existing sample plan (Lower Body) is included as preset #3', () => {
    const lowerBody = PRESET_WORKOUTS[2];
    expect(lowerBody.tag).toBe('Lower Body');
    expect(lowerBody.title).toBe('30-Min Kettlebell + Dumbbell Leg Builder');
    expect(lowerBody.steps).toHaveLength(6);
  });
});
