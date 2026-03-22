/**
 * Unit tests for sample plan data
 */

import { describe, it, expect } from 'vitest';
import { SAMPLE_PLAN, SAMPLE_PLAN_STEPS } from './samplePlan';
import { validateWorkoutPlan } from './workoutSchema';

describe('samplePlan', () => {
  it('SAMPLE_PLAN validates against workout schema', () => {
    const result = validateWorkoutPlan(SAMPLE_PLAN);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('has 6 exercises', () => {
    expect(SAMPLE_PLAN_STEPS).toHaveLength(6);
  });

  it('all exercise_ids are valid', () => {
    const result = validateWorkoutPlan(SAMPLE_PLAN);
    expect(result.valid).toBe(true);
  });

  it('includes title and description', () => {
    expect(SAMPLE_PLAN.title).toBeTruthy();
    expect(SAMPLE_PLAN.description).toBeTruthy();
  });
});
