/**
 * Preset workout plans — selectable from the home page
 *
 * The 4 presets cover bodyweight, core, lower body (original sample), and upper body.
 * The Lower Body preset matches the original SAMPLE_PLAN from samplePlan.ts.
 */
import type { WorkoutStep, WorkoutPlan } from './workoutSchema';

export interface PresetWorkout extends WorkoutPlan {
  tag: string;        // short label for tab/pill, e.g. "Bodyweight"
  emoji: string;      // visual identifier
  equipment: string;  // "None" | "Dumbbells" | "Kettlebell + Dumbbell"
  duration: string;   // e.g. "15 min"
  difficulty: string; // "Beginner" | "Intermediate"
}

export const PRESET_WORKOUTS: PresetWorkout[] = [
  {
    tag: 'Bodyweight',
    emoji: '🔥',
    equipment: 'None',
    duration: '15 min',
    difficulty: 'Beginner',
    title: '15-Min Bodyweight Burn',
    description: 'No equipment needed. Just you and 15 minutes.',
    steps: [
      { type: 'work', exercise_id: 'high_knees',       duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 30 },
      { type: 'work', exercise_id: 'push_up',           duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 30 },
      { type: 'work', exercise_id: 'reverse_lunge',     duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 30 },
      { type: 'work', exercise_id: 'plank',             duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'mountain_climber',  duration_sec: 30, sets: 3, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },
  {
    tag: 'Core',
    emoji: '🎯',
    equipment: 'None',
    duration: '20 min',
    difficulty: 'Intermediate',
    title: '20-Min Core Blaster',
    description: 'All core, all fire. Bodyweight only.',
    steps: [
      { type: 'work', exercise_id: 'high_knees',       duration_sec: 60, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'dead_bug',          duration_sec: 40, sets: 2, set_rest_sec: 15, rest_after_sec: 30 },
      { type: 'work', exercise_id: 'bicycle_crunch',    duration_sec: 30, sets: 3, set_rest_sec: 15, rest_after_sec: 30 },
      { type: 'work', exercise_id: 'side_plank',        duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 30 },
      { type: 'work', exercise_id: 'flutter_kick',      duration_sec: 30, sets: 3, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'bird_dog',          duration_sec: 40, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'hollow_hold',       duration_sec: 20, sets: 3, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },
  {
    tag: 'Lower Body',
    emoji: '🏋️',
    equipment: 'Kettlebell + Dumbbell',
    duration: '30 min',
    difficulty: 'Intermediate',
    title: '30-Min Kettlebell + Dumbbell Leg Builder',
    description: 'Lower-body strength session using kettlebells and dumbbells.',
    steps: [
      { type: 'work', exercise_id: 'high_knees',       duration_sec: 60, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'goblet_squat',      duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
      { type: 'work', exercise_id: 'db_rdl',            duration_sec: 45, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
      { type: 'work', exercise_id: 'reverse_lunge',     duration_sec: 60, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
      { type: 'work', exercise_id: 'kb_swing',          duration_sec: 40, sets: 4, set_rest_sec: 20, rest_after_sec: 0  },
    ],
  },
  {
    tag: 'Upper Body',
    emoji: '💪',
    equipment: 'Dumbbells',
    duration: '25 min',
    difficulty: 'Intermediate',
    title: '25-Min Dumbbell Upper Body',
    description: 'Push, pull, and press. Grab your dumbbells.',
    steps: [
      { type: 'work', exercise_id: 'push_up',                   duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'single_arm_db_row',         duration_sec: 40, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
      { type: 'work', exercise_id: 'db_floor_press',            duration_sec: 40, sets: 3, set_rest_sec: 30, rest_after_sec: 60 },
      { type: 'work', exercise_id: 'lateral_raise',             duration_sec: 30, sets: 3, set_rest_sec: 20, rest_after_sec: 45 },
      { type: 'work', exercise_id: 'bicep_curl',                duration_sec: 30, sets: 3, set_rest_sec: 20, rest_after_sec: 45 },
      { type: 'work', exercise_id: 'overhead_tricep_extension', duration_sec: 30, sets: 3, set_rest_sec: 20, rest_after_sec: 0  },
    ],
  },
];
