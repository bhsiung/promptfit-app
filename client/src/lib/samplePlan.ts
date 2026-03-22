/**
 * Sample workout plan data — shared between HowItWorksSection and SampleWorkoutSection
 */
import type { WorkoutStep, WorkoutPlan } from './workoutSchema';

export const SAMPLE_PLAN_STEPS: WorkoutStep[] = [
  { type: 'work', exercise_id: 'high_knees',       duration_sec: 60, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
  { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
  { type: 'work', exercise_id: 'goblet_squat',      duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
  { type: 'work', exercise_id: 'db_rdl',            duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
  { type: 'work', exercise_id: 'reverse_lunge',     duration_sec: 60, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
  { type: 'work', exercise_id: 'kb_swing',          duration_sec: 40, sets: 4, set_rest_sec: 20, rest_after_sec: 0  },
];

export const SAMPLE_PLAN: WorkoutPlan = {
  title: '30-Min Kettlebell + Dumbbell Leg Builder',
  description: 'Lower-body strength session using kettlebells and dumbbells.',
  steps: SAMPLE_PLAN_STEPS,
};
