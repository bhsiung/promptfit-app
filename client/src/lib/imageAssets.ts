/**
 * Workout Renderer — Image Asset Mapping (v3)
 * Maps exercise_id to CDN URLs for 4 responsive sizes:
 *   mobile_2x  → 800px wide WebP (Retina mobile)
 *   mobile_1x  → 400px wide WebP (standard mobile)
 *   thumb_2x   → 200px wide WebP (Retina thumbnail)
 *   thumb_1x   → 100px wide WebP (standard thumbnail)
 *
 * Unilateral exercises (18 total) have separate left/right frame variants.
 * Non-unilateral exercises have a single neutral frame set.
 *
 * Placeholder convention:
 *   - PLACEHOLDER_URL: used for exercises without real images yet
 *   All placeholder entries are marked with a // TODO: comment for easy grep
 *
 * Kettlebell exercises (5) added 2026-03-08 from pipeline Run #022/#023 (E2 flat vector style).
 * CDN2 = pipeline-test-viewer bucket (same CloudFront distribution, different path prefix).
 */

const CDN = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663298408851/XyFvSN3VK3nvaXR5w2ESua';
const CDN2 = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663298408851/6UENsf7ApyY3mr8A4k64sG';

// TODO: replace with real CDN URLs when unilateral animations are generated
const PLACEHOLDER_URL = `${CDN}/push_up_frame1_mobile_2x_16e13720.webp`;

export interface ExerciseFrameSet {
  mobile_2x: string;
  mobile_1x: string;
  thumb_2x: string;
  thumb_1x: string;
}

export interface ExerciseFramePair {
  frame1: ExerciseFrameSet;
  frame2: ExerciseFrameSet;
}

/** Bilateral exercise: one neutral frame pair */
export interface BilateralFrames {
  kind: 'bilateral';
  neutral: ExerciseFramePair;
  isPlaceholder: boolean;
}

/** Unilateral exercise: separate left and right frame pairs */
export interface UnilateralFrames {
  kind: 'unilateral';
  left: ExerciseFramePair;
  right: ExerciseFramePair;
  isPlaceholder: boolean; // true if either side is a placeholder
}

export type ExerciseFrames = BilateralFrames | UnilateralFrames;

// ─── Helper to build a placeholder FrameSet ─────────────────────────────────
function placeholderSet(url: string): ExerciseFrameSet {
  return { mobile_2x: url, mobile_1x: url, thumb_2x: url, thumb_1x: url };
}

function placeholderPair(frame1Url: string, frame2Url: string): ExerciseFramePair {
  return { frame1: placeholderSet(frame1Url), frame2: placeholderSet(frame2Url) };
}

// ─── Bilateral exercises with real images ───────────────────────────────────
// (23 exercises from Run #001–#023, 12 from Run #024 as local PNG)
const BILATERAL_REAL: Record<string, ExerciseFramePair> = {
  // ─── Kettlebell exercises — E2 flat vector style (Run #022/#023) ───────────
  goblet_squat: {
    frame1: {
      mobile_2x: `${CDN2}/goblet_squat_frame1_mobile_2x_559eaf39.webp`,
      mobile_1x: `${CDN2}/goblet_squat_frame1_mobile_1x_ad9f0aac.webp`,
      thumb_2x:  `${CDN2}/goblet_squat_frame1_thumb_2x_44ae2a39.webp`,
      thumb_1x:  `${CDN2}/goblet_squat_frame1_thumb_1x_da9aff52.webp`,
    },
    frame2: {
      mobile_2x: `${CDN2}/goblet_squat_frame2_mobile_2x_1fb1e29f.webp`,
      mobile_1x: `${CDN2}/goblet_squat_frame2_mobile_1x_ecc4f3ce.webp`,
      thumb_2x:  `${CDN2}/goblet_squat_frame2_thumb_2x_78b09bca.webp`,
      thumb_1x:  `${CDN2}/goblet_squat_frame2_thumb_1x_3a9a9a97.webp`,
    },
  },
  kb_swing: {
    frame1: {
      mobile_2x: `${CDN2}/kb_swing_frame1_mobile_2x_ded60e4a.webp`,
      mobile_1x: `${CDN2}/kb_swing_frame1_mobile_1x_4119b817.webp`,
      thumb_2x:  `${CDN2}/kb_swing_frame1_thumb_2x_02518b4e.webp`,
      thumb_1x:  `${CDN2}/kb_swing_frame1_thumb_1x_70dc4535.webp`,
    },
    frame2: {
      mobile_2x: `${CDN2}/kb_swing_frame2_mobile_2x_a6169e50.webp`,
      mobile_1x: `${CDN2}/kb_swing_frame2_mobile_1x_25114e85.webp`,
      thumb_2x:  `${CDN2}/kb_swing_frame2_thumb_2x_92634866.webp`,
      thumb_1x:  `${CDN2}/kb_swing_frame2_thumb_1x_83c0eb9d.webp`,
    },
  },
  arnold_press: {
    frame1: {
      mobile_2x: `${CDN2}/arnold_press_frame1_mobile_2x_bd63c7f5.webp`,
      mobile_1x: `${CDN2}/arnold_press_frame1_mobile_1x_7b72621b.webp`,
      thumb_2x:  `${CDN2}/arnold_press_frame1_thumb_2x_a5a84956.webp`,
      thumb_1x:  `${CDN2}/arnold_press_frame1_thumb_1x_7f5a8bb6.webp`,
    },
    frame2: {
      mobile_2x: `${CDN2}/arnold_press_frame2_mobile_2x_224db033.webp`,
      mobile_1x: `${CDN2}/arnold_press_frame2_mobile_1x_ad2c424f.webp`,
      thumb_2x:  `${CDN2}/arnold_press_frame2_thumb_2x_2ff3032f.webp`,
      thumb_1x:  `${CDN2}/arnold_press_frame2_thumb_1x_289ba997.webp`,
    },
  },
  // ─── End kettlebell exercises ──────────────────────────────────────────────

  // ─── Run #024 exercises — local PNG (Stage 3 calibrated) ───────────────────
  ab_rollout: {
    frame1: placeholderSet('/images/exercises/ab_rollout_f1_stage3_b0dd299f.png'),
    frame2: placeholderSet('/images/exercises/ab_rollout_f2_stage3_c1af3187.png'),
  },
  assisted_pull_up: {
    frame1: placeholderSet('/images/exercises/assisted_pull_up_f1_stage3_b49d6029.png'),
    frame2: placeholderSet('/images/exercises/assisted_pull_up_f2_stage3_ed64c635.png'),
  },
  band_pull_apart: {
    frame1: placeholderSet('/images/exercises/band_pull_apart_f1_stage2_4258bc1c.png'),
    frame2: placeholderSet('/images/exercises/band_pull_apart_f2_stage2_2936ccfd.png'),
  },
  battle_rope_wave: {
    frame1: placeholderSet('/images/exercises/battle_rope_wave_f1_stage3_239806ca.png'),
    frame2: placeholderSet('/images/exercises/battle_rope_wave_f2_stage3_91fea4d7.png'),
  },
  bear_crawl: {
    frame1: placeholderSet('/images/exercises/bear_crawl_f1_stage3_dae8999f.png'),
    frame2: placeholderSet('/images/exercises/bear_crawl_f2_stage3_1be120c3.png'),
  },
  bicep_curl: {
    frame1: placeholderSet('/images/exercises/bicep_curl_f1_stage2_7e0a31dd.png'),
    frame2: placeholderSet('/images/exercises/bicep_curl_f2_stage2_ffcf50b2_d345e86a.png'),
  },
  bicycle_crunch: {
    frame1: placeholderSet('/images/exercises/bicycle_crunch_f2_stage2_try4_f75902e9.png'),
    frame2: placeholderSet('/images/exercises/bicycle_crunch_f2_stage2_try4_f75902e9.png'),
  },
  bodyweight_squat: {
    frame1: placeholderSet('/images/exercises/bodyweight_squat_f1_stage3_008fc6cf.png'),
    frame2: placeholderSet('/images/exercises/bodyweight_squat_f2_stage3_a11035ed.png'),
  },
  box_jump: {
    frame1: placeholderSet('/images/exercises/box_jump_f1_stage3_f15188a3.png'),
    frame2: placeholderSet('/images/exercises/box_jump_f2_stage3_b8fc4e28.png'),
  },
  // ─── End Run #024 ──────────────────────────────────────────────────────────
  dead_bug: {
    frame1: placeholderSet('/images/exercises/animation_dead_bug_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_dead_bug_bilateral_stage3_f2.png'),
  },
  glute_bridge: {
    frame1: placeholderSet('/images/exercises/animation_glute_bridge_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_glute_bridge_bilateral_stage3_f2.png'),
  },
  high_knees: {
    frame1: placeholderSet('/images/exercises/animation_high_knees_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_high_knees_bilateral_stage3_f2.png'),
  },
  hip_thrust: {
    frame1: placeholderSet('/images/exercises/animation_hip_thrust_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_hip_thrust_bilateral_stage3_f2.png'),
  },
  mountain_climber: {
    frame1: placeholderSet('/images/exercises/animation_mountain_climber_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_mountain_climber_bilateral_stage3_f2.png'),
  },
  russian_twist: {
    frame1: placeholderSet('/images/exercises/animation_russian_twist_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_russian_twist_bilateral_stage3_f2.png'),
  },
  squat_jump: {
    frame1: placeholderSet('/images/exercises/animation_squat_jump_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_squat_jump_bilateral_stage3_f2.png'),
  },
  flutter_kick: {
    frame1: placeholderSet('/images/exercises/animation_flutter_kick_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_flutter_kick_bilateral_stage3_f2.png'),
  },
  hollow_hold: {
    frame1: placeholderSet('/images/exercises/animation_hollow_hold_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_hollow_hold_bilateral_stage3_f2.png'),
  },
  superman_hold: {
    frame1: placeholderSet('/images/exercises/animation_superman_hold_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_superman_hold_bilateral_stage3_f2.png'),
  },
  v_up: {
    frame1: placeholderSet('/images/exercises/animation_v_up_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_v_up_bilateral_stage3_f2.png'),
  },
  lying_leg_raise: {
    frame1: placeholderSet('/images/exercises/animation_lying_leg_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_lying_leg_raise_bilateral_stage3_f2.png'),
  },
  reverse_crunch: {
    frame1: placeholderSet('/images/exercises/animation_reverse_crunch_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_reverse_crunch_bilateral_stage3_f2.png'),
  },
  toe_touch_crunch: {
    frame1: placeholderSet('/images/exercises/animation_toe_touch_crunch_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_toe_touch_crunch_bilateral_stage3_f2.png'),
  },
  incline_push_up: {
    frame1: placeholderSet('/images/exercises/animation_incline_push_up_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_incline_push_up_bilateral_stage3_f2.png'),
  },
  decline_push_up: {
    frame1: placeholderSet('/images/exercises/animation_decline_push_up_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_decline_push_up_bilateral_stage3_f2.png'),
  },
  diamond_push_up: {
    frame1: placeholderSet('/images/exercises/animation_diamond_push_up_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_diamond_push_up_bilateral_stage3_f2.png'),
  },
  pike_push_up: {
    frame1: placeholderSet('/images/exercises/animation_pike_push_up_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_pike_push_up_bilateral_stage3_f2.png'),
  },
  db_floor_press: {
    frame1: placeholderSet('/images/exercises/animation_db_floor_press_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_db_floor_press_bilateral_stage3_f2.png'),
  },
  db_bench_press: {
    frame1: placeholderSet('/images/exercises/animation_db_bench_press_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_db_bench_press_bilateral_stage3_f2.png'),
  },
  incline_db_press: {
    frame1: placeholderSet('/images/exercises/animation_incline_db_press_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_incline_db_press_bilateral_stage3_f2.png'),
  },
  db_shoulder_press: {
    frame1: placeholderSet('/images/exercises/animation_db_shoulder_press_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_db_shoulder_press_bilateral_stage3_f2.png'),
  },
  lateral_raise: {
    frame1: placeholderSet('/images/exercises/animation_lateral_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_lateral_raise_bilateral_stage3_f2.png'),
  },
  front_raise: {
    frame1: placeholderSet('/images/exercises/animation_front_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_front_raise_bilateral_stage3_f2.png'),
  },
  overhead_tricep_extension: {
    frame1: placeholderSet('/images/exercises/animation_overhead_tricep_extension_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_overhead_tricep_extension_bilateral_stage3_f2.png'),
  },
  close_grip_press: {
    frame1: placeholderSet('/images/exercises/animation_close_grip_press_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_close_grip_press_bilateral_stage3_f2.png'),
  },
  sumo_squat: {
    frame1: placeholderSet('/images/exercises/animation_sumo_squat_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_sumo_squat_bilateral_stage3_f2.png'),
  },
  kb_front_squat: {
    frame1: placeholderSet('/images/exercises/animation_kb_front_squat_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_kb_front_squat_bilateral_stage3_f2.png'),
  },
  db_rdl: {
    frame1: placeholderSet('/images/exercises/animation_db_rdl_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_db_rdl_bilateral_stage3_f2.png'),
  },
  sumo_deadlift: {
    frame1: placeholderSet('/images/exercises/animation_sumo_deadlift_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_sumo_deadlift_bilateral_stage3_f2.png'),
  },
  calf_raise: {
    frame1: placeholderSet('/images/exercises/animation_calf_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_calf_raise_bilateral_stage3_f2.png'),
  },
  wall_sit: {
    frame1: placeholderSet('/images/exercises/animation_wall_sit_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_wall_sit_bilateral_stage3_f2.png'),
  },
  kb_clean: {
    frame1: placeholderSet('/images/exercises/animation_kb_clean_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_kb_clean_bilateral_stage3_f2.png'),
  },
  hanging_leg_raise: {
    frame1: placeholderSet('/images/exercises/animation_hanging_leg_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_hanging_leg_raise_bilateral_stage3_f2.png'),
  },
  dead_hang: {
    frame1: placeholderSet('/images/exercises/animation_hanging_leg_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_hanging_leg_raise_bilateral_stage3_f1.png'),
  },
  hanging_knee_raise: {
    frame1: placeholderSet('/images/exercises/animation_hanging_knee_raise_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_hanging_knee_raise_bilateral_stage3_f2.png'),
  },
  cable_crunch: {
    frame1: placeholderSet('/images/exercises/animation_cable_crunch_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_cable_crunch_bilateral_stage3_f2.png'),
  },
  butt_kicks: {
    frame1: placeholderSet('/images/exercises/animation_butt_kicks_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_butt_kicks_bilateral_stage3_f2.png'),
  },
  db_thruster: {
    frame1: placeholderSet('/images/exercises/animation_db_thruster_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_db_thruster_bilateral_stage3_f2.png'),
  },
  farmer_carry: {
    frame1: placeholderSet('/images/exercises/animation_farmer_carry_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_farmer_carry_bilateral_stage3_f2.png'),
  },
  sled_push: {
    frame1: placeholderSet('/images/exercises/animation_sled_push_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_sled_push_bilateral_stage3_f2.png'),
  },
  sled_pull: {
    frame1: placeholderSet('/images/exercises/animation_sled_pull_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_sled_pull_bilateral_stage3_f2.png'),
  },
  rowing_machine: {
    frame1: placeholderSet('/images/exercises/animation_rowing_machine_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_rowing_machine_bilateral_stage3_f2.png'),
  },
  jump_rope: {
    frame1: placeholderSet('/images/exercises/animation_jump_rope_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_jump_rope_bilateral_stage3_f2.png'),
  },
  skater_jump: {
    frame1: placeholderSet('/images/exercises/animation_skater_jump_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_skater_jump_bilateral_stage3_f2.png'),
  },
  // ─── DEPLOY_ANCHOR ─────────────────────────────────────────────────────────

  preacher_curl: {
    frame1: {
      mobile_2x: `${CDN}/preacher_curl_frame1_mobile_2x_3be47a68.webp`,
      mobile_1x: `${CDN}/preacher_curl_frame1_mobile_1x_64a3ca1f.webp`,
      thumb_2x:  `${CDN}/preacher_curl_frame1_thumb_2x_0e9d2fab.webp`,
      thumb_1x:  `${CDN}/preacher_curl_frame1_thumb_1x_8c224b07.webp`,
    },
    frame2: {
      mobile_2x: `${CDN}/preacher_curl_frame2_mobile_2x_0acfb223.webp`,
      mobile_1x: `${CDN}/preacher_curl_frame2_mobile_1x_d65c4bc5.webp`,
      thumb_2x:  `${CDN}/preacher_curl_frame2_thumb_2x_00029308.webp`,
      thumb_1x:  `${CDN}/preacher_curl_frame2_thumb_1x_a4f6ce2b.webp`,
    },
  },
  pull_up: {
    frame1: placeholderSet('/images/exercises/pull_up_f1_stage3_2009eb82.png'),
    frame2: placeholderSet('/images/exercises/pull_up_f2_stage3_24896e5e.png'),
  },
  push_up: {
    frame1: {
      mobile_2x: `${CDN}/push_up_frame1_mobile_2x_16e13720.webp`,
      mobile_1x: `${CDN}/push_up_frame1_mobile_1x_95235f5b.webp`,
      thumb_2x:  `${CDN}/push_up_frame1_thumb_2x_1ba804a2.webp`,
      thumb_1x:  `${CDN}/push_up_frame1_thumb_1x_189555f5.webp`,
    },
    frame2: {
      mobile_2x: `${CDN}/push_up_frame2_mobile_2x_69750bd5.webp`,
      mobile_1x: `${CDN}/push_up_frame2_mobile_1x_2f4513d7.webp`,
      thumb_2x:  `${CDN}/push_up_frame2_thumb_2x_a1bd4b5b.webp`,
      thumb_1x:  `${CDN}/push_up_frame2_thumb_1x_62d9b149.webp`,
    },
  },
  rear_delt_raise: {
    frame1: {
      mobile_2x: `${CDN}/rear_delt_raise_frame1_mobile_2x_37c2e294.webp`,
      mobile_1x: `${CDN}/rear_delt_raise_frame1_mobile_1x_effbf48d.webp`,
      thumb_2x:  `${CDN}/rear_delt_raise_frame1_thumb_2x_9ddbbb9e.webp`,
      thumb_1x:  `${CDN}/rear_delt_raise_frame1_thumb_1x_32a29347.webp`,
    },
    frame2: {
      mobile_2x: `${CDN}/rear_delt_raise_frame2_mobile_2x_a9b7501b.webp`,
      mobile_1x: `${CDN}/rear_delt_raise_frame2_mobile_1x_ce62519c.webp`,
      thumb_2x:  `${CDN}/rear_delt_raise_frame2_thumb_2x_ca145109.webp`,
      thumb_1x:  `${CDN}/rear_delt_raise_frame2_thumb_1x_1ce5ab84.webp`,
    },
  },
  renegade_row: {
    frame1: {
      mobile_2x: `${CDN}/renegade_row_frame1_mobile_2x_41b6b033.webp`,
      mobile_1x: `${CDN}/renegade_row_frame1_mobile_1x_059ea4ba.webp`,
      thumb_2x:  `${CDN}/renegade_row_frame1_thumb_2x_f99122fb.webp`,
      thumb_1x:  `${CDN}/renegade_row_frame1_thumb_1x_26adda03.webp`,
    },
    frame2: {
      mobile_2x: `${CDN}/renegade_row_frame2_mobile_2x_e2473426.webp`,
      mobile_1x: `${CDN}/renegade_row_frame2_mobile_1x_e1b80d8f.webp`,
      thumb_2x:  `${CDN}/renegade_row_frame2_thumb_2x_833a385a.webp`,
      thumb_1x:  `${CDN}/renegade_row_frame2_thumb_1x_51753140.webp`,
    },
  },
  scapular_pull_up: {
    frame1: {
      mobile_2x: `${CDN}/scapular_pull_up_frame1_mobile_2x_9f17bd58.webp`,
      mobile_1x: `${CDN}/scapular_pull_up_frame1_mobile_1x_b3f2a019.webp`,
      thumb_2x:  `${CDN}/scapular_pull_up_frame1_thumb_2x_f99e3eb5.webp`,
      thumb_1x:  `${CDN}/scapular_pull_up_frame1_thumb_1x_69dfa3c1.webp`,
    },
    frame2: {
      mobile_2x: `${CDN}/scapular_pull_up_frame2_mobile_2x_806dccda.webp`,
      mobile_1x: `${CDN}/scapular_pull_up_frame2_mobile_1x_fba3e017.webp`,
      thumb_2x:  `${CDN}/scapular_pull_up_frame2_thumb_2x_fbabde51.webp`,
      thumb_1x:  `${CDN}/scapular_pull_up_frame2_thumb_1x_cef96c25.webp`,
    },
  },
  dip: {
    frame1: placeholderSet('/images/exercises/animation_dips_bilateral_stage3_f1.png'),
    frame2: placeholderSet('/images/exercises/animation_dips_bilateral_stage3_f2.png'),
  },
  upright_row: {
    frame1: {
      mobile_2x: `${CDN}/upright_row_frame1_mobile_2x_9f657498.webp`,
      mobile_1x: `${CDN}/upright_row_frame1_mobile_1x_ecad0743.webp`,
      thumb_2x:  `${CDN}/upright_row_frame1_thumb_2x_bfc71e3a.webp`,
      thumb_1x:  `${CDN}/upright_row_frame1_thumb_1x_f7546271.webp`,
    },
    frame2: {
      mobile_2x: `${CDN}/upright_row_frame2_mobile_2x_c342b613.webp`,
      mobile_1x: `${CDN}/upright_row_frame2_mobile_1x_7b8356ab.webp`,
      thumb_2x:  `${CDN}/upright_row_frame2_thumb_2x_e3e63e64.webp`,
      thumb_1x:  `${CDN}/upright_row_frame2_thumb_1x_6345abc3.webp`,
    },
  },
  // kb_swing replaced above with E2 flat vector style (Run #022)
  // Note: single_arm_db_row is unilateral — see UNILATERAL_REAL below
};

// ─── Unilateral exercises with real images ───────────────────────────────────
// Each entry has separate left and right frame pairs.
// TODO: All entries below use placeholder URLs — replace with real CDN URLs
//       after generating left/right oriented animations via exercise-animation skill.
const UNILATERAL_REAL: Record<string, { left: ExerciseFramePair; right: ExerciseFramePair }> = {
  bird_dog: {
    left:  { frame1: placeholderSet('/images/exercises/bird_dog_left_f1_stage2_de1cb7e7.png'), frame2: placeholderSet('/images/exercises/bird_dog_left_f1_stage2_de1cb7e7.png') },
    right: { frame1: placeholderSet('/images/exercises/bird_dog_f1_stage2_3e73cffa_3681800b.png'), frame2: placeholderSet('/images/exercises/bird_dog_f1_stage2_3e73cffa_3681800b.png') },
  },
  walking_lunge: {
    left:  { frame1: placeholderSet('/images/exercises/animation_walking_lunge_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_walking_lunge_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_walking_lunge_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_walking_lunge_right_stage3_f2.png') },
  },
  lunge_jump: {
    left:  { frame1: placeholderSet('/images/exercises/animation_lunge_jump_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_lunge_jump_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_lunge_jump_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_lunge_jump_right_stage3_f2.png') },
  },
  // ─── UNILATERAL_DEPLOY_ANCHOR ────────────────────────────────────────────────
  // ── Lower Body ──────────────────────────────────────────────────────────────
  bulgarian_split_squat: {
    left:  { frame1: placeholderSet('/images/exercises/animation_bulgarian_split_squat_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_bulgarian_split_squat_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_bulgarian_split_squat_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_bulgarian_split_squat_right_stage3_f2.png') },
  },
  reverse_lunge: {
    left:  { frame1: placeholderSet('/images/exercises/animation_reverse_lunge_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_reverse_lunge_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_reverse_lunge_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_reverse_lunge_right_stage3_f2.png') },
  },
  forward_lunge: {
    left:  { frame1: placeholderSet('/images/exercises/animation_forward_lunge_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_forward_lunge_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_forward_lunge_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_forward_lunge_right_stage3_f2.png') },
  },
  lateral_lunge: {
    left:  { frame1: placeholderSet('/images/exercises/animation_lateral_lunge_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_lateral_lunge_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_lateral_lunge_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_lateral_lunge_right_stage3_f2.png') },
  },
  curtsy_lunge: {
    left:  { frame1: placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f2.png') },
  },
  step_up: {
    left:  { frame1: placeholderSet('/images/exercises/animation_step_up_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_step_up_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_step_up_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_step_up_right_stage3_f2.png') },
  },
  single_leg_glute_bridge: {
    left:  { frame1: placeholderSet('/images/exercises/animation_single_leg_glute_bridge_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_single_leg_glute_bridge_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_single_leg_glute_bridge_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_single_leg_glute_bridge_right_stage3_f2.png') },
  },
  single_leg_rdl: {
    left:  { frame1: placeholderSet('/images/exercises/animation_single_leg_rdl_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_single_leg_rdl_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_single_leg_rdl_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_single_leg_rdl_right_stage3_f2.png') },
  },
  single_leg_calf_raise: {
    left:  { frame1: placeholderSet('/images/exercises/animation_single_leg_calf_raise_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_single_leg_calf_raise_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_single_leg_calf_raise_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_single_leg_calf_raise_right_stage3_f2.png') },
  },
  // ── Pull / Upper ────────────────────────────────────────────────────────────
  single_arm_db_row: {
    // TODO: generate single_arm_db_row_left_frame1/2 and _right_frame1/2
    // Note: currently has bilateral frames in old system — needs re-generation
    left:  placeholderPair(PLACEHOLDER_URL, PLACEHOLDER_URL),
    right: placeholderPair(PLACEHOLDER_URL, PLACEHOLDER_URL),
  },
  concentration_curl: {
    // TODO: generate concentration_curl_left_frame1/2 and _right_frame1/2
    left:  placeholderPair(PLACEHOLDER_URL, PLACEHOLDER_URL),
    right: placeholderPair(PLACEHOLDER_URL, PLACEHOLDER_URL),
  },
  // ── Core ────────────────────────────────────────────────────────────────────
  side_plank: {
    left:  { frame1: placeholderSet('/images/exercises/animation_side_plank_reach_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_side_plank_reach_left_stage3_f1.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_side_plank_reach_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_side_plank_reach_right_stage3_f1.png') },
  },
  side_plank_reach: {
    left:  { frame1: placeholderSet('/images/exercises/animation_side_plank_reach_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_side_plank_reach_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_side_plank_reach_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_side_plank_reach_right_stage3_f2.png') },
  },
  woodchopper: {
    left:  { frame1: placeholderSet('/images/exercises/animation_woodchopper_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_woodchopper_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_woodchopper_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_woodchopper_right_stage3_f2.png') },
  },
  // ── Conditioning ────────────────────────────────────────────────────────────
  suitcase_carry: {
    left:  { frame1: placeholderSet('/images/exercises/animation_suitcase_carry_left_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_suitcase_carry_left_stage3_f2.png') },
    right: { frame1: placeholderSet('/images/exercises/animation_suitcase_carry_right_stage3_f1.png'), frame2: placeholderSet('/images/exercises/animation_suitcase_carry_right_stage3_f2.png') },
  },
};


// ─── Fallback placeholder for bilateral exercises without real images ─────────
const BILATERAL_PLACEHOLDER: ExerciseFramePair = {
  frame1: BILATERAL_REAL.push_up.frame1,
  frame2: BILATERAL_REAL.push_up.frame2,
};

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Get animation frames for an exercise.
 * @param exerciseId  The exercise_id string
 * @param side        'left' | 'right' — only used for unilateral exercises
 */
export function getExerciseFrames(exerciseId: string, side?: 'left' | 'right'): ExerciseFrames {
  // Unilateral path
  if (UNILATERAL_REAL[exerciseId]) {
    const entry = UNILATERAL_REAL[exerciseId];
    const resolvedSide = side ?? 'left'; // default to left if side not specified
    const isPlaceholder =
      entry.left.frame1.mobile_1x === PLACEHOLDER_URL ||
      entry.right.frame1.mobile_1x === PLACEHOLDER_URL;
    return {
      kind: 'unilateral',
      left: entry.left,
      right: entry.right,
      isPlaceholder,
      // Convenience: expose the active side's frames as neutral for backwards compat
      ...{ neutral: entry[resolvedSide] },
    } as UnilateralFrames;
  }

  // Bilateral path
  if (BILATERAL_REAL[exerciseId]) {
    return { kind: 'bilateral', neutral: BILATERAL_REAL[exerciseId], isPlaceholder: false };
  }

  // Fallback placeholder
  return { kind: 'bilateral', neutral: BILATERAL_PLACEHOLDER, isPlaceholder: true };
}

/**
 * Get the active frame pair for rendering — handles both bilateral and unilateral.
 * For unilateral exercises, pass the current side.
 */
export function getActiveFramePair(exerciseId: string, side?: 'left' | 'right'): ExerciseFramePair {
  const frames = getExerciseFrames(exerciseId, side);
  if (frames.kind === 'unilateral') {
    return frames[side ?? 'left'];
  }
  return frames.neutral;
}

// ─── Extra frames for exercises with > 2 animation frames ────────────────────
const EXTRA_FRAMES: Record<string, {
  neutral?: ExerciseFrameSet[];
  left?: ExerciseFrameSet[];
  right?: ExerciseFrameSet[];
}> = {
  dead_bug: {
    neutral: [
      placeholderSet('/images/exercises/animation_dead_bug_bilateral_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_dead_bug_bilateral_stage3_f4.png'),
    ],
  },
  reverse_lunge: {
    left: [
      placeholderSet('/images/exercises/animation_reverse_lunge_left_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_reverse_lunge_left_stage3_f4.png'),
    ],
    right: [
      placeholderSet('/images/exercises/animation_reverse_lunge_right_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_reverse_lunge_right_stage3_f4.png'),
    ],
  },
  flutter_kick: {
    neutral: [
      placeholderSet('/images/exercises/animation_flutter_kick_bilateral_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_flutter_kick_bilateral_stage3_f4.png'),
    ],
  },
  forward_lunge: {
    left: [
      placeholderSet('/images/exercises/animation_forward_lunge_left_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_forward_lunge_left_stage3_f4.png'),
    ],
    right: [
      placeholderSet('/images/exercises/animation_forward_lunge_right_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_forward_lunge_right_stage3_f4.png'),
    ],
  },
  walking_lunge: {
    left: [
      placeholderSet('/images/exercises/animation_walking_lunge_left_stage3_f3.png'),
    ],
    right: [
      placeholderSet('/images/exercises/animation_walking_lunge_right_stage3_f3.png'),
    ],
  },
  lateral_lunge: {
    left: [
      placeholderSet('/images/exercises/animation_lateral_lunge_left_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_lateral_lunge_left_stage3_f4.png'),
    ],
    right: [
      placeholderSet('/images/exercises/animation_lateral_lunge_right_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_lateral_lunge_right_stage3_f4.png'),
    ],
  },
  curtsy_lunge: {
    left: [
      placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f4.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f5.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f6.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f7.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_left_stage3_f8.png'),
    ],
    right: [
      placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f4.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f5.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f6.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f7.png'),
      placeholderSet('/images/exercises/animation_curtsy_lunge_right_stage3_f8.png'),
    ],
  },
  db_rdl: {
    neutral: [
      placeholderSet('/images/exercises/animation_db_rdl_bilateral_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_db_rdl_bilateral_stage3_f4.png'),
    ],
  },
  skater_jump: {
    neutral: [
      placeholderSet('/images/exercises/animation_skater_jump_bilateral_stage3_f3.png'),
      placeholderSet('/images/exercises/animation_skater_jump_bilateral_stage3_f4.png'),
    ],
  },
  // ─── EXTRA_FRAMES_DEPLOY_ANCHOR ──────────────────────────────────────────────
};

/**
 * Get all animation frames for an exercise as a flat array.
 * 2-frame exercises return [frame1, frame2]; 4-frame exercises return [f1,f2,f3,f4].
 */
export function getActiveFrames(exerciseId: string, side?: 'left' | 'right'): ExerciseFrameSet[] {
  const pair = getActiveFramePair(exerciseId, side);
  const base: ExerciseFrameSet[] = [pair.frame1, pair.frame2];
  const extra = EXTRA_FRAMES[exerciseId];
  if (!extra) return base;
  const extras = (side === 'left' || side === 'right')
    ? (extra[side] ?? extra.neutral)
    : (extra.neutral ?? extra.left ?? extra.right); // no side: neutral → left → right
  return extras ? [...base, ...extras] : base;
}

export function hasRealImage(exerciseId: string): boolean {
  return exerciseId in BILATERAL_REAL || exerciseId in UNILATERAL_REAL;
}

export function isUnilateralExercise(exerciseId: string): boolean {
  return exerciseId in UNILATERAL_REAL;
}

export const EXERCISES_WITH_IMAGES = [
  ...Object.keys(BILATERAL_REAL),
  ...Object.keys(UNILATERAL_REAL),
];

// Export raw maps for testing
export const BILATERAL_IMAGES = BILATERAL_REAL;
export const UNILATERAL_IMAGES = UNILATERAL_REAL;
