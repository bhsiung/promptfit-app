import { describe, it, expect } from 'vitest';
import { selectCountdownFirstUpStep } from './countdownStep';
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

describe('selectCountdownFirstUpStep', () => {
  it('regression: pre-workout countdown returns the FIRST step (index 0), not the second', () => {
    // Bug: countdown overlay used plan.steps[currentStepIndex + 1],
    // which displayed exercise #2 (plank) instead of #1 (push_up).
    const step = selectCountdownFirstUpStep(plan, 0);
    expect(step?.exercise_id).toBe('push_up');
    expect(step?.exercise_id).not.toBe('plank');
  });

  it('returns the step at the given index for non-zero positions', () => {
    expect(selectCountdownFirstUpStep(plan, 1)?.exercise_id).toBe('plank');
  });

  it('returns null when plan is null', () => {
    expect(selectCountdownFirstUpStep(null, 0)).toBeNull();
  });

  it('returns null when plan is undefined', () => {
    expect(selectCountdownFirstUpStep(undefined, 0)).toBeNull();
  });

  it('returns null when index is out of range', () => {
    expect(selectCountdownFirstUpStep(plan, 99)).toBeNull();
  });
});
