import { describe, it, expect } from 'vitest';
import { selectFirstUpStep } from './countdownStep';
import type { WorkoutPlan } from './workoutSchema';

const plan: WorkoutPlan = {
  title: 'Test',
  steps: [
    {
      type: 'work',
      exercise_id: 'push_up',
      duration_sec: 9,
      reps: 3,
      sets: 2,
      set_rest_sec: 2,
      rest_after_sec: 2,
    },
    {
      type: 'work',
      exercise_id: 'plank',
      duration_sec: 2,
      sets: 1,
      set_rest_sec: 0,
      rest_after_sec: 0,
    },
  ],
};

describe('selectFirstUpStep', () => {
  it('regression: pre-workout countdown returns the FIRST step (index 0), not the second', () => {
    // Bug: countdown overlay used plan.steps[currentStepIndex + 1],
    // which displayed exercise #2 (plank) instead of #1 (push_up).
    const step = selectFirstUpStep(plan);
    expect(step?.exercise_id).toBe('push_up');
    expect(step?.exercise_id).not.toBe('plank');
  });

  it('returns null when plan is null', () => {
    expect(selectFirstUpStep(null)).toBeNull();
  });

  it('returns null when plan is undefined', () => {
    expect(selectFirstUpStep(undefined)).toBeNull();
  });

  it('returns null when plan has no steps', () => {
    expect(selectFirstUpStep({ title: 'Empty', steps: [] })).toBeNull();
  });
});
