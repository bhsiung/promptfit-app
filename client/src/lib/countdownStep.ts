import type { WorkoutPlan, WorkoutStep } from './workoutSchema';

/**
 * Returns the step shown in the pre-workout countdown overlay's
 * "First Up" line — always the first step in the plan.
 *
 * The pre-workout countdown only fires once at the start of a workout,
 * before any progression has occurred (see `useWorkoutPlayer.startWorkout`),
 * so the "first up" exercise is unambiguously `plan.steps[0]`.
 *
 * Historical note: the inline call site previously used
 * `plan.steps[currentStepIndex + 1]`, which displayed exercise #2
 * during the initial countdown (currentStepIndex was already 0).
 * Regression coverage lives in countdownStep.test.ts.
 */
export function selectFirstUpStep(
  plan: WorkoutPlan | null | undefined,
): WorkoutStep | null {
  if (!plan) return null;
  return plan.steps[0] ?? null;
}
