/**
 * Preset workout plans — used by home page and /programs page
 *
 * Categories for /programs page:
 *   quick      — Quick & No Equipment (highest traffic intent)
 *   core       — Stronger Core
 *   lower      — Lower Body Tone
 *   upper      — Upper Body Shape
 *   cardio     — Cardio Burn
 *   mobility   — Morning Stretch & Move
 */
import type { WorkoutPlan } from './workoutSchema';

export type ProgramCategory = 'quick' | 'core' | 'lower' | 'upper' | 'cardio' | 'mobility';

export interface PresetWorkout extends WorkoutPlan {
  tag: string;        // short label for tab/pill, e.g. "Bodyweight"
  /** @deprecated — no longer rendered, kept for backward compat */
  emoji?: string;
  equipment: string;  // "None" | "Dumbbells" | "Kettlebell + Dumbbell"
  duration: string;   // e.g. "15 min"
  difficulty: string; // "Beginner" | "Intermediate"
  category: ProgramCategory;
}

/** Returns the program card hero image srcSet for a preset workout (middle exercise). */
export function getProgramCardImage(workout: PresetWorkout): { src1x: string; src2x: string } {
  const midIdx = Math.floor(workout.steps.length / 2);
  const exerciseId = workout.steps[midIdx].exercise_id;
  return {
    src1x: `/images/programs/${exerciseId}_456.webp`,
    src2x: `/images/programs/${exerciseId}_912.webp`,
  };
}

export const PROGRAM_CATEGORIES: { key: ProgramCategory; label: string; description: string }[] = [
  { key: 'quick',    label: 'Quick & No Equipment', description: 'Short bodyweight workouts you can do anywhere — no gear, no excuses.' },
  { key: 'core',     label: 'Stronger Core',        description: 'Targeted core sessions to build stability, strength, and control.' },
  { key: 'lower',    label: 'Lower Body Tone',      description: 'Legs, glutes, and hips — from bodyweight to kettlebell.' },
  { key: 'upper',    label: 'Upper Body Shape',      description: 'Push, pull, and press your way to a stronger upper body.' },
  { key: 'cardio',   label: 'Cardio Burn',           description: 'Heart-pumping conditioning sessions to build endurance and burn calories.' },
  { key: 'mobility', label: 'Morning Stretch & Move', description: 'Gentle movement to wake up your body and improve flexibility.' },
];

export const PRESET_WORKOUTS: PresetWorkout[] = [
  // ─── Quick & No Equipment ──────────────────────────────────────────────────
  {
    category: 'quick',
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
    category: 'quick',
    tag: 'Express',
    emoji: '⚡',
    equipment: 'None',
    duration: '10 min',
    difficulty: 'Beginner',
    title: '10-Min Express Full Body',
    description: 'Maximum effort, minimum time. Perfect for busy days.',
    steps: [
      { type: 'work', exercise_id: 'jumping_jack',     duration_sec: 30, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'incline_push_up',   duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'glute_bridge',      duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'dead_bug',          duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },
  {
    category: 'quick',
    tag: 'No Jumping',
    emoji: '🤫',
    equipment: 'None',
    duration: '15 min',
    difficulty: 'Beginner',
    title: '15-Min Low-Impact Burn',
    description: 'Apartment-friendly — no jumping, no noise, still effective.',
    steps: [
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'reverse_lunge',     duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'push_up',           duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'glute_bridge',      duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'plank',             duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'bird_dog',          duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },

  // ─── Stronger Core ─────────────────────────────────────────────────────────
  {
    category: 'core',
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
    category: 'core',
    tag: 'Core',
    emoji: '🧘',
    equipment: 'None',
    duration: '12 min',
    difficulty: 'Beginner',
    title: '12-Min Core Foundations',
    description: 'Build core stability from the ground up. Great for beginners.',
    steps: [
      { type: 'work', exercise_id: 'dead_bug',          duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'bird_dog',          duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'plank',             duration_sec: 20, sets: 3, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'glute_bridge',      duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'superman_hold',     duration_sec: 20, sets: 2, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },

  // ─── Lower Body Tone ───────────────────────────────────────────────────────
  {
    category: 'lower',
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
    category: 'lower',
    tag: 'Lower Body',
    emoji: '🦵',
    equipment: 'None',
    duration: '15 min',
    difficulty: 'Beginner',
    title: '15-Min Bodyweight Legs & Glutes',
    description: 'No equipment lower body — squats, lunges, and bridges.',
    steps: [
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 40, sets: 3, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'reverse_lunge',     duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'glute_bridge',      duration_sec: 30, sets: 3, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'wall_sit',          duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'calf_raise',        duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },

  // ─── Upper Body Shape ──────────────────────────────────────────────────────
  {
    category: 'upper',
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
  {
    category: 'upper',
    tag: 'Upper Body',
    emoji: '🫸',
    equipment: 'None',
    duration: '15 min',
    difficulty: 'Beginner',
    title: '15-Min Bodyweight Push & Pull',
    description: 'No weights needed — push-ups, dips, and holds.',
    steps: [
      { type: 'work', exercise_id: 'push_up',           duration_sec: 30, sets: 3, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'diamond_push_up',    duration_sec: 25, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'tricep_dip',         duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'pike_push_up',       duration_sec: 25, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'plank',              duration_sec: 30, sets: 2, set_rest_sec: 15, rest_after_sec: 0  },
    ],
  },

  // ─── Cardio Burn ───────────────────────────────────────────────────────────
  {
    category: 'cardio',
    tag: 'Cardio',
    emoji: '❤️‍🔥',
    equipment: 'None',
    duration: '15 min',
    difficulty: 'Intermediate',
    title: '15-Min HIIT Cardio Blast',
    description: 'High intensity, short bursts. Get your heart rate up fast.',
    steps: [
      { type: 'work', exercise_id: 'jumping_jack',     duration_sec: 30, sets: 1, set_rest_sec: 0,  rest_after_sec: 10 },
      { type: 'work', exercise_id: 'high_knees',       duration_sec: 30, sets: 3, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'burpee',           duration_sec: 30, sets: 3, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'mountain_climber',  duration_sec: 30, sets: 3, set_rest_sec: 15, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'squat_jump',       duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 0  },
    ],
  },
  {
    category: 'cardio',
    tag: 'Cardio',
    emoji: '🏃',
    equipment: 'None',
    duration: '20 min',
    difficulty: 'Beginner',
    title: '20-Min Steady-State Cardio',
    description: 'Keep moving, keep breathing. Beginner-friendly conditioning.',
    steps: [
      { type: 'work', exercise_id: 'jumping_jack',     duration_sec: 45, sets: 1, set_rest_sec: 0,  rest_after_sec: 15 },
      { type: 'work', exercise_id: 'high_knees',       duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'butt_kicks',       duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 40, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'mountain_climber',  duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 20 },
      { type: 'work', exercise_id: 'bear_crawl',       duration_sec: 30, sets: 2, set_rest_sec: 20, rest_after_sec: 0  },
    ],
  },

  // ─── Morning Stretch & Move ────────────────────────────────────────────────
  {
    category: 'mobility',
    tag: 'Morning',
    emoji: '🌅',
    equipment: 'None',
    duration: '10 min',
    difficulty: 'Beginner',
    title: '10-Min Morning Wake-Up',
    description: 'Gentle movement to start your day. Low intensity, big impact.',
    steps: [
      { type: 'work', exercise_id: 'bird_dog',          duration_sec: 30, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'dead_bug',          duration_sec: 30, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'glute_bridge',      duration_sec: 30, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'superman_hold',     duration_sec: 20, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'bodyweight_squat',  duration_sec: 30, sets: 1, set_rest_sec: 0,  rest_after_sec: 0  },
    ],
  },
  {
    category: 'mobility',
    tag: 'Morning',
    emoji: '🧘',
    equipment: 'None',
    duration: '12 min',
    difficulty: 'Beginner',
    title: '12-Min Stretch & Strengthen',
    description: 'Mobility meets stability. Perfect for recovery days.',
    steps: [
      { type: 'work', exercise_id: 'bird_dog',          duration_sec: 30, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'dead_bug',          duration_sec: 30, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'side_plank',        duration_sec: 20, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'glute_bridge',      duration_sec: 30, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'hollow_hold',       duration_sec: 15, sets: 2, set_rest_sec: 10, rest_after_sec: 15 },
      { type: 'work', exercise_id: 'superman_hold',     duration_sec: 20, sets: 2, set_rest_sec: 10, rest_after_sec: 0  },
    ],
  },
];
