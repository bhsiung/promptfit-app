import { describe, it, expect } from 'vitest';
import {
  validateWorkoutPlan,
  parseAndValidateWorkout,
  parseWorkoutFromUrl,
  EXERCISE_ALIASES,
  findClosestExerciseId,
  ALLOWED_EXERCISE_IDS,
} from './workoutSchema';

// Helper: minimal valid step
const validStep = (overrides: Record<string, unknown> = {}) => ({
  type: 'work',
  exercise_id: 'push_up',
  duration_sec: 30,
  sets: 1,
  set_rest_sec: 0,
  rest_after_sec: 0,
  ...overrides,
});

// ─── Feature 1: Exercise ID Aliasing ──────────────────────────────────────────

describe('Exercise ID aliasing', () => {
  it('resolves kb_deadlift → sumo_deadlift', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'kb_deadlift' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('sumo_deadlift');
  });

  it('resolves dumbbell_row → db_row', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'dumbbell_row' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('db_row');
  });

  it('resolves kettlebell_swing → kb_swing', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'kettlebell_swing' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('kb_swing');
  });

  it('resolves pushup (no underscore) → push_up', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'pushup' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('push_up');
  });

  it('resolves pullup → pull_up', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'pullup' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('pull_up');
  });

  it('does not alter canonical IDs', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'push_up' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('push_up');
  });

  it('resolves db_back_squat → goblet_squat', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'db_back_squat' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('goblet_squat');
  });

  it('resolves split_squat → bulgarian_split_squat', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'split_squat' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('bulgarian_split_squat');
  });

  it('resolves box_step_up → step_up', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'box_step_up' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('step_up');
  });

  it('accepts newly added IDs: dip, toes_to_bar, jumping_jack', () => {
    for (const id of ['dip', 'toes_to_bar', 'jumping_jack', 'half_burpee', 'band_lateral_walk', 'super_slow_jog']) {
      const result = validateWorkoutPlan({ steps: [validStep({ exercise_id: id })] });
      expect(result.valid, `${id} should be valid`).toBe(true);
    }
  });

  it('alias map only contains values that are valid exercise IDs', () => {
    for (const [alias, canonical] of Object.entries(EXERCISE_ALIASES)) {
      expect(
        (ALLOWED_EXERCISE_IDS as readonly string[]).includes(canonical),
        `Alias "${alias}" maps to "${canonical}" which is not a valid exercise ID`,
      ).toBe(true);
    }
  });

  it('resolves aliases case-insensitively', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'KB_Deadlift' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('sumo_deadlift');
  });

  it('resolves hyphenated exercise IDs to underscores', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'push-up' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].exercise_id).toBe('push_up');
  });
});

// ─── Feature 2: Fuzzy Match + Suggestion ──────────────────────────────────────

describe('findClosestExerciseId', () => {
  it('suggests sumo_deadlift for kb_deadlift when not aliased', () => {
    const match = findClosestExerciseId('kb_deadlifts');
    expect(match).toBe('sumo_deadlift');
  });

  it('suggests push_up for push_ups', () => {
    const match = findClosestExerciseId('push_ups');
    expect(match).toBe('push_up');
  });

  it('suggests goblet_squat for goblet_squats', () => {
    const match = findClosestExerciseId('goblet_squats');
    expect(match).toBe('goblet_squat');
  });

  it('suggests lateral_raise for lateral_raises (plural)', () => {
    const match = findClosestExerciseId('lateral_raises');
    expect(match).toBe('lateral_raise');
  });

  it('returns null for completely unrelated input', () => {
    const match = findClosestExerciseId('zzzz_nonsense_xyz');
    expect(match).toBeNull();
  });

  it('handles hyphenated input', () => {
    const match = findClosestExerciseId('goblet-squat');
    expect(match).toBe('goblet_squat');
  });

  it('finds match via substring containment', () => {
    const match = findClosestExerciseId('plank');
    expect(match).not.toBeNull();
  });
});

describe('Fuzzy match in validation errors', () => {
  it('includes suggestion in error message for unknown exercise_id', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'lateral_raises' })],
    });
    expect(result.valid).toBe(false);
    const err = result.errors.find(e => e.path === 'steps[0].exercise_id');
    expect(err).toBeDefined();
    expect(err!.message).toContain('Did you mean');
    expect(err!.message).toContain('lateral_raise');
  });

  it('does not include suggestion when no close match exists', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'zzzz_nonsense' })],
    });
    expect(result.valid).toBe(false);
    const err = result.errors.find(e => e.path === 'steps[0].exercise_id');
    expect(err).toBeDefined();
    expect(err!.message).not.toContain('Did you mean');
  });
});

// ─── Feature 3: Auto-calc duration_sec from reps (per-exercise sec_per_rep) ───

describe('Auto-calc duration_sec from reps', () => {
  it('uses push_up sec_per_rep (2s): 10 reps → 20s', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'push_up', reps: 10, duration_sec: undefined })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].duration_sec).toBe(20);
  });

  it('uses bodyweight_squat sec_per_rep (3s): 12 reps → 36s', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'bodyweight_squat', reps: 12, duration_sec: null })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].duration_sec).toBe(36);
  });

  it('uses burpee sec_per_rep (5s): 6 reps → 30s', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'burpee', reps: 6, duration_sec: undefined })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].duration_sec).toBe(30);
  });

  it('does NOT override explicit duration_sec when reps is also present', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ reps: 10, duration_sec: 45 })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].duration_sec).toBe(45);
  });

  it('still requires duration_sec when reps is absent', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ duration_sec: undefined })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('duration_sec'))).toBe(true);
  });

  it('enforces minimum of 5s for auto-calculated duration (push_up 1 rep → 5s, not 2s)', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'push_up', reps: 1, duration_sec: undefined })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].duration_sec).toBe(5);
  });
});

// ─── Existing validation (regression coverage) ────────────────────────────────

describe('validateWorkoutPlan — baseline', () => {
  it('accepts a valid minimal plan', () => {
    const result = validateWorkoutPlan({ steps: [validStep()] });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps).toHaveLength(1);
  });

  it('rejects non-object input', () => {
    expect(validateWorkoutPlan(null).valid).toBe(false);
    expect(validateWorkoutPlan('string').valid).toBe(false);
    expect(validateWorkoutPlan([]).valid).toBe(false);
  });

  it('rejects missing steps', () => {
    const result = validateWorkoutPlan({});
    expect(result.valid).toBe(false);
    expect(result.errors[0].path).toBe('steps');
  });

  it('rejects empty steps array', () => {
    const result = validateWorkoutPlan({ steps: [] });
    expect(result.valid).toBe(false);
  });

  it('rejects missing required fields', () => {
    const result = validateWorkoutPlan({
      steps: [{ type: 'work', exercise_id: 'push_up' }],
    });
    expect(result.valid).toBe(false);
    const fields = result.errors.map(e => e.path);
    expect(fields).toContain('steps[0].sets');
    expect(fields).toContain('steps[0].set_rest_sec');
    expect(fields).toContain('steps[0].rest_after_sec');
  });

  it('rejects removed fields (mode, weight_kg, etc.)', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ mode: 'timer' })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors[0].message).toContain('no longer part of the schema');
  });

  it('rejects invalid exercise_id', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: 'fake_exercise' })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects invalid type', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ type: 'invalid' })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects negative duration_sec', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ duration_sec: -5 })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects non-integer reps', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ reps: 3.5 })],
    });
    expect(result.valid).toBe(false);
  });

  it('preserves optional label field', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ label: 'Heavy Push-Up' })],
    });
    expect(result.valid).toBe(true);
    expect(result.plan!.steps[0].label).toBe('Heavy Push-Up');
  });

  it('rejects non-object step', () => {
    const result = validateWorkoutPlan({
      steps: ['not an object'],
    });
    expect(result.valid).toBe(false);
    expect(result.errors[0].message).toContain('Each step must be an object');
  });

  it('rejects null step', () => {
    const result = validateWorkoutPlan({
      steps: [null],
    });
    expect(result.valid).toBe(false);
    expect(result.errors[0].message).toContain('Each step must be an object');
  });

  it('rejects missing type', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ type: undefined })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('type is required'))).toBe(true);
  });

  it('rejects missing exercise_id', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ exercise_id: undefined })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('exercise_id is required'))).toBe(true);
  });

  it('rejects non-integer sets', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ sets: 1.5 })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('sets must be a positive integer'))).toBe(true);
  });

  it('rejects zero sets', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ sets: 0 })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects negative set_rest_sec', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ set_rest_sec: -1 })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('set_rest_sec must be a non-negative number'))).toBe(true);
  });

  it('rejects negative rest_after_sec', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ rest_after_sec: -1 })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('rest_after_sec must be a non-negative number'))).toBe(true);
  });

  it('rejects non-string label', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ label: 123 })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('label must be a string'))).toBe(true);
  });

  it('rejects zero reps', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ reps: 0 })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('reps must be a positive integer'))).toBe(true);
  });

  it('rejects negative reps', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ reps: -5 })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects zero duration_sec', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ duration_sec: 0 })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('duration_sec must be a positive number'))).toBe(true);
  });

  it('rejects duration_sec as string', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ duration_sec: 'thirty' })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('duration_sec must be a positive number'))).toBe(true);
  });

  it('rejects missing sets', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ sets: undefined })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('sets is required'))).toBe(true);
  });

  it('rejects missing set_rest_sec', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ set_rest_sec: undefined })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('set_rest_sec is required'))).toBe(true);
  });

  it('rejects missing rest_after_sec', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ rest_after_sec: undefined })],
    });
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.message.includes('rest_after_sec is required'))).toBe(true);
  });

  it('rejects all removed fields: weight_kg, countdown_sec, note, rest_sec', () => {
    for (const field of ['weight_kg', 'countdown_sec', 'note', 'rest_sec']) {
      const result = validateWorkoutPlan({
        steps: [validStep({ [field]: 'something' })],
      });
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.message.includes(`"${field}" is no longer part of the schema`))).toBe(true);
    }
  });

  it('rejects sets as null', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ sets: null })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects set_rest_sec as null', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ set_rest_sec: null })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects rest_after_sec as null', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ rest_after_sec: null })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects set_rest_sec as string', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ set_rest_sec: 'ten' })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects rest_after_sec as string', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ rest_after_sec: 'ten' })],
    });
    expect(result.valid).toBe(false);
  });

  it('rejects sets as string', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ sets: 'two' })],
    });
    expect(result.valid).toBe(false);
  });

  it('does not auto-calc duration from non-positive reps', () => {
    const result = validateWorkoutPlan({
      steps: [validStep({ reps: -1, duration_sec: undefined })],
    });
    expect(result.valid).toBe(false);
  });
});

// ─── parseAndValidateWorkout ─────────────────────────────────────────────────

describe('parseAndValidateWorkout', () => {
  it('parses valid JSON and validates', () => {
    const json = JSON.stringify({ steps: [validStep()] });
    const result = parseAndValidateWorkout(json);
    expect(result.valid).toBe(true);
  });

  it('returns error for invalid JSON', () => {
    const result = parseAndValidateWorkout('not json at all {{{');
    expect(result.valid).toBe(false);
    expect(result.errors[0].path).toBe('json');
    expect(result.errors[0].message).toContain('Invalid JSON');
  });

  it('validates parsed JSON against schema', () => {
    const result = parseAndValidateWorkout(JSON.stringify({ steps: [] }));
    expect(result.valid).toBe(false);
  });
});

// ─── parseWorkoutFromUrl ─────────────────────────────────────────────────────

describe('parseWorkoutFromUrl', () => {
  it('returns null when no data param', () => {
    expect(parseWorkoutFromUrl('#')).toBeNull();
    expect(parseWorkoutFromUrl('?foo=bar')).toBeNull();
    expect(parseWorkoutFromUrl('')).toBeNull();
  });

  it('parses raw JSON from hash', () => {
    const json = JSON.stringify({ steps: [validStep()] });
    const encoded = encodeURIComponent(json);
    const result = parseWorkoutFromUrl(`#data=${encoded}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(true);
  });

  it('parses raw JSON from search params', () => {
    const json = JSON.stringify({ steps: [validStep()] });
    const encoded = encodeURIComponent(json);
    const result = parseWorkoutFromUrl(`?data=${encoded}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(true);
  });

  it('parses base64-encoded JSON', () => {
    const json = JSON.stringify({ steps: [validStep()] });
    const b64 = btoa(json);
    const result = parseWorkoutFromUrl(`#data=${b64}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(true);
  });

  it('parses base64url-encoded JSON (- and _ instead of + and /)', () => {
    const json = JSON.stringify({ steps: [validStep()] });
    const b64 = btoa(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const result = parseWorkoutFromUrl(`#data=${b64}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(true);
  });

  it('handles hash without # prefix', () => {
    const json = JSON.stringify({ steps: [validStep()] });
    const encoded = encodeURIComponent(json);
    const result = parseWorkoutFromUrl(`data=${encoded}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(true);
  });

  it('returns validation errors for invalid workout in URL', () => {
    const json = JSON.stringify({ steps: [] });
    const encoded = encodeURIComponent(json);
    const result = parseWorkoutFromUrl(`#data=${encoded}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(false);
  });

  it('falls back to raw when base64 decode produces non-JSON', () => {
    // A string that is valid base64 but decodes to non-JSON-looking text
    // "abc" in base64 is "YWJj" — decoded is "abc" which doesn't start with { or [
    // So it should fall back to treating "YWJj" as raw JSON, which will fail to parse
    const result = parseWorkoutFromUrl('#data=YWJj');
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(false);
  });

  it('handles non-base64 data that looks like JSON', () => {
    // Raw JSON that happens to not be valid base64
    const json = JSON.stringify({ steps: [validStep()] });
    // Use encodeURIComponent so the JSON characters are escaped
    const result = parseWorkoutFromUrl(`#data=${encodeURIComponent(json)}`);
    expect(result).not.toBeNull();
    expect(result!.valid).toBe(true);
  });
});
