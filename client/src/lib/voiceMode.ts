/**
 * Voice Mode — manages voice coaching style preference
 *
 * Three modes:
 *   - 'mute': no audio at all
 *   - 'default': minimal, non-intrusive announcements (exercise names + countdown)
 *   - 'encouraging': coach-like, more talkative with mid-exercise encouragement
 *
 * Persisted in localStorage under 'workout_voice_mode'.
 * Default: 'encouraging' — new users get the coach experience first.
 */

export type VoiceMode = 'mute' | 'default' | 'encouraging';

const VOICE_MODE_KEY = 'workout_voice_mode';

/** Read the persisted voice mode. Falls back to 'encouraging'. */
export function getVoiceMode(): VoiceMode {
  if (typeof window === 'undefined') return 'encouraging';
  const stored = localStorage.getItem(VOICE_MODE_KEY);
  if (stored === 'mute' || stored === 'default' || stored === 'encouraging') return stored;
  return 'encouraging';
}

/** Persist the voice mode to localStorage. */
export function setVoiceMode(mode: VoiceMode): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(VOICE_MODE_KEY, mode);
}

// ─── Encouraging phrase pools ─────────────────────────────────────────────────

const HALFWAY_PHRASES = [
  'encourage_halfway_1', // "Halfway there!"
  'encourage_halfway_2', // "Keep it up!"
  'encourage_halfway_3', // "Looking good!"
  'encourage_halfway_4', // "You got this!"
  'encourage_halfway_5', // "Stay strong!"
  'encourage_halfway_6', // "Nice pace!"
];

const FINISH_PHRASES = [
  'encourage_finish_1', // "Almost done!"
  'encourage_finish_2', // "Push through!"
  'encourage_finish_3', // "Finish strong!"
  'encourage_finish_4', // "Last few seconds!"
  'encourage_finish_5', // "You're almost there!"
];

const REST_PHRASES = [
  'encourage_rest_1', // "Nice work!"
  'encourage_rest_2', // "Great set!"
  'encourage_rest_3', // "Well done!"
  'encourage_rest_4', // "Solid effort!"
];

const COMPLETE_PHRASES = [
  'encourage_complete_1', // "Amazing job! Workout complete!"
  'encourage_complete_2', // "You crushed it! Workout complete!"
];

// ─── Random selection with no-repeat ──────────────────────────────────────────

let _lastHalfway = '';
let _lastFinish = '';
let _lastRest = '';

/** Pick a random item from pool, avoiding the last pick. */
function pickRandom(pool: string[], last: string): string {
  if (pool.length <= 1) return pool[0];
  let pick: string;
  do {
    pick = pool[Math.floor(Math.random() * pool.length)];
  } while (pick === last && pool.length > 1);
  return pick;
}

/** Get a random halfway encouragement clip id. */
export function getHalfwayClip(): string {
  const pick = pickRandom(HALFWAY_PHRASES, _lastHalfway);
  _lastHalfway = pick;
  return pick;
}

/** Get a random finish encouragement clip id. */
export function getFinishClip(): string {
  const pick = pickRandom(FINISH_PHRASES, _lastFinish);
  _lastFinish = pick;
  return pick;
}

/** Get a random rest-start encouragement clip id. */
export function getRestClip(): string {
  const pick = pickRandom(REST_PHRASES, _lastRest);
  _lastRest = pick;
  return pick;
}

/** Get a random completion clip id. */
export function getCompleteClip(): string {
  return pickRandom(COMPLETE_PHRASES, '');
}

/** Reset no-repeat tracking (for testing). */
export function _resetTracking(): void {
  _lastHalfway = '';
  _lastFinish = '';
  _lastRest = '';
}
