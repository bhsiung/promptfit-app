/**
 * Workout Renderer — Text-to-Speech Utilities
 *
 * Primary: pre-generated OpenAI TTS MP3 clips in /audio/tts/
 * Fallback: Web Speech API (SpeechSynthesis) when no exerciseId is provided
 *
 * Pure builder functions are kept for testability (unit tests).
 */

// ─── Clip resolution constants ───────────────────────────────────────────────

export const COMMON_DURATIONS = [10, 15, 20, 25, 30, 35, 40, 45, 60];
export const COMMON_REPS = [5, 8, 10, 12, 15, 20];

/** Round to the nearest value in a sorted array. Returns null if outside range. */
function nearestIn(value: number, arr: number[]): number | null {
  if (value < arr[0] * 0.7 || value > arr[arr.length - 1] * 1.3) return null;
  let best = arr[0];
  let bestDist = Math.abs(value - best);
  for (const v of arr) {
    const dist = Math.abs(value - v);
    if (dist < bestDist) { best = v; bestDist = dist; }
  }
  return best;
}

/** Resolve the best pre-generated clip for an exercise start announcement. */
export function resolveExerciseStartClip(exerciseId: string, durationSec: number, reps?: number): string {
  // Prefer reps clip if reps are specified
  if (reps !== undefined) {
    const nearestRep = nearestIn(reps, COMMON_REPS);
    if (nearestRep !== null) return `/audio/tts/${exerciseId}_${nearestRep}r.mp3`;
    return `/audio/tts/${exerciseId}.mp3`;
  }
  const nearestDur = nearestIn(durationSec, COMMON_DURATIONS);
  if (nearestDur !== null) return `/audio/tts/${exerciseId}_${nearestDur}s.mp3`;
  return `/audio/tts/${exerciseId}.mp3`;
}

/** Resolve rest countdown clip path. */
export function resolveRestCountdownClip(nextExerciseId: string): string {
  return `/audio/tts/rest_next_${nextExerciseId}.mp3`;
}

/** Resolve pro tip clip path. */
export function resolveProTipClip(exerciseId: string): string {
  return `/audio/tts/${exerciseId}_tip.mp3`;
}

/**
 * Check if there's enough rest time to play the "next move" countdown.
 * Needs: clipDuration + 4s (for 3,2,1 countdown gaps) + 1s (for "Rest." announce).
 * Also requires rest >= 10s minimum.
 */
export function shouldPlayRestCountdown(restDurationSec: number, clipDurationSec: number): boolean {
  if (restDurationSec < 10) return false;
  const needed = clipDurationSec + 4 + 1;
  return restDurationSec >= needed;
}

// ─── Encouraging cue scheduler (pure, testable) ─────────────────────────────

/** Estimated announcement durations (seconds) */
const ANNOUNCE_DURATION_BILATERAL = 2.5; // single clip: "Push-Up. 30 seconds."
const ANNOUNCE_DURATION_UNILATERAL = 5;  // two clips: "The left side." + "Bulgarian Split Squat. 15 seconds."
const MIN_CUE_GAP = 3; // minimum seconds between any two audio cues

export interface EncouragingCueSchedule {
  proTipAt: number | null;   // elapsed second to fire pro tip
  halfwayAt: number | null;  // elapsed second to fire halfway encouragement
  finishAt: number | null;   // timeRemaining value to fire finish encouragement
  skipProTip: boolean;
  skipHalfway: boolean;
  skipFinish: boolean;
}

/**
 * Determine which encouraging cues to play and when, given exercise duration
 * and whether it's unilateral (longer announcement).
 *
 * Guarantees no cue overlaps with the announcement or with other cues.
 */
export function scheduleEncouragingCues(
  totalDurationSec: number,
  isUnilateral: boolean,
): EncouragingCueSchedule {
  const announceDur = isUnilateral ? ANNOUNCE_DURATION_UNILATERAL : ANNOUNCE_DURATION_BILATERAL;

  // Skip everything for short exercises
  if (totalDurationSec <= 10) {
    return { proTipAt: null, halfwayAt: null, finishAt: null, skipProTip: true, skipHalfway: true, skipFinish: true };
  }

  const midpoint = Math.floor(totalDurationSec / 2);

  // Pro tip: fires at announceDur + 1s (rounded up to next integer)
  const proTipElapsed = Math.ceil(announceDur) + 1;

  // Finish: at timeRemaining = 5 → elapsed = totalDuration - 5
  const finishElapsed = totalDurationSec - 5;

  // Available window for cues: from proTipElapsed to finishElapsed
  // Need: proTip → MIN_CUE_GAP → halfway → MIN_CUE_GAP → finish → 2s → countdown(3,2,1)

  // Pro tip: skip if not enough time after announcement
  const skipProTip = proTipElapsed + MIN_CUE_GAP > midpoint;

  // Halfway: skip if it would overlap with pro tip or finish
  const skipHalfway =
    midpoint <= proTipElapsed + (skipProTip ? 0 : MIN_CUE_GAP) ||
    midpoint >= finishElapsed - MIN_CUE_GAP + 1;

  // Finish: skip if total duration too short for finish + countdown gap
  const skipFinish = totalDurationSec < 12;

  return {
    proTipAt: skipProTip ? null : proTipElapsed,
    halfwayAt: skipHalfway ? null : midpoint,
    finishAt: skipFinish ? null : 5,
    skipProTip,
    skipHalfway,
    skipFinish,
  };
}

// ─── Duration manifest ──────────────────────────────────────────────────────

let _manifest: Record<string, number> | null = null;

export async function loadManifest(): Promise<void> {
  if (_manifest) return;
  try {
    const res = await fetch('/audio/tts/manifest.json');
    if (res.ok) _manifest = await res.json();
  } catch {
    // Manifest not available — durations will use fallback estimates
  }
}

export function getClipDuration(clipId: string): number {
  if (_manifest && _manifest[clipId]) return _manifest[clipId];
  // Fallback: estimate 2.5s for most clips
  return 2.5;
}

// ─── Pure text builders (testable, no side effects) ─────────────────────────

export function buildExerciseAnnouncement(
  name: string,
  mode: 'reps' | 'timer',
  reps?: number,
  durationSec?: number,
): string {
  if (mode === 'reps' && reps !== undefined) {
    const estSec = reps * 3;
    return `${name}. ${reps} rep${reps !== 1 ? 's' : ''}, ${estSec} seconds.`;
  }
  if (mode === 'timer' && durationSec !== undefined) {
    return `${name}. ${durationSec} second${durationSec !== 1 ? 's' : ''}.`;
  }
  return `${name}.`;
}

export function buildRestAnnouncement(seconds: number, nextExerciseName?: string): string {
  const restText = `Rest. ${seconds} second${seconds !== 1 ? 's' : ''}.`;
  if (nextExerciseName) return `${restText} Next up: ${nextExerciseName}.`;
  return restText;
}

export function buildCountdownText(seconds: number): string | null {
  if (seconds === 3 || seconds === 2 || seconds === 1) return String(seconds);
  return null;
}

export function buildCompletionText(): string {
  return 'Congratulations! Workout complete. Great job!';
}

export function buildGetReadyText(seconds: number, firstExerciseName?: string): string {
  const base = `Get ready! Starting in ${seconds} second${seconds !== 1 ? 's' : ''}.`;
  if (firstExerciseName) return `${base} First up: ${firstExerciseName}.`;
  return base;
}

// ─── Mute state (persisted in localStorage) ─────────────────────────────────

const MUTE_KEY = 'workout_muted';

export function isMuted(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(MUTE_KEY) === 'true';
}

export function setMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  if (muted) {
    localStorage.setItem(MUTE_KEY, 'true');
    cancelSpeech();
  } else {
    localStorage.removeItem(MUTE_KEY);
  }
}

// ─── Audio clip playback (primary path) ──────────────────────────────────────

let _currentAudio: HTMLAudioElement | null = null;

/**
 * Play a pre-generated MP3 clip.
 * Cancels any currently playing clip first.
 */
function playClip(src: string): void {
  if (typeof window === 'undefined') return;
  if (isMuted()) return;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio = null;
  }
  const audio = new Audio(src);
  _currentAudio = audio;
  audio.play().catch(() => {});
}

/**
 * Play two clips in sequence — first clip, then thenSrc once it ends.
 * Used for unilateral announcements: exercise name → "Left." / "Right."
 */
function playClipThen(src: string, thenSrc: string): void {
  if (typeof window === 'undefined') return;
  if (isMuted()) return;
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio = null;
  }
  const audio = new Audio(src);
  _currentAudio = audio;
  audio.addEventListener('ended', () => {
    if (!isMuted()) {
      const next = new Audio(thenSrc);
      _currentAudio = next;
      next.play().catch(() => {});
    }
  });
  audio.play().catch(() => {});
}

// ─── Browser TTS fallback ────────────────────────────────────────────────────

let _selectedVoice: SpeechSynthesisVoice | null = null;

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  return window.speechSynthesis.getVoices();
}

export function getSortedEnglishVoices(): SpeechSynthesisVoice[] {
  const voices = getAvailableVoices().filter(v => v.lang.startsWith('en') || v.lang === '');
  const score = (v: SpeechSynthesisVoice): number => {
    const name = v.name.toLowerCase();
    if (name.includes('enhanced') || name.includes('premium') || name.includes('neural')) return 100;
    if (name.includes('google')) return 80;
    if (name.includes('siri') || name.includes('samantha') || name.includes('alex')) return 70;
    if (name.includes('microsoft')) return 60;
    if (v.localService) return 40;
    return 20;
  };
  return voices.sort((a, b) => score(b) - score(a));
}

export function getBestDefaultVoice(): SpeechSynthesisVoice | null {
  return getSortedEnglishVoices()[0] ?? null;
}

export function setSelectedVoice(voice: SpeechSynthesisVoice | null): void {
  _selectedVoice = voice;
}

export function getSelectedVoice(): SpeechSynthesisVoice | null {
  return _selectedVoice;
}

export function speak(text: string, rate = 1.0, pitch = 1.0): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  if (isMuted()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  utterance.pitch = pitch;
  utterance.volume = 1;
  const voice = _selectedVoice ?? getBestDefaultVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

export function cancelSpeech(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio = null;
  }
}

// ─── Announce functions (use MP3 clips, fallback to browser TTS) ─────────────

/**
 * Announce an exercise start with duration/reps info.
 * Uses pre-generated compound clips (e.g., "Push-Up. 30 seconds.").
 * Falls back to name-only clip, then browser TTS.
 */
export function announceExercise(
  name: string,
  mode: 'reps' | 'timer',
  reps?: number,
  durationSec?: number,
  exerciseId?: string,
  side?: 'left' | 'right',
): void {
  if (exerciseId) {
    // Resolve the best compound clip (name + duration/reps)
    const clipSrc = resolveExerciseStartClip(exerciseId, durationSec ?? 0, mode === 'reps' ? reps : undefined);
    if (side) {
      playClipThen(`/audio/tts/phrase_the_${side}_side.mp3`, clipSrc);
    } else {
      playClip(clipSrc);
    }
  } else {
    speak(buildExerciseAnnouncement(name, mode, reps, durationSec), 0.95, 1.0);
  }
}

export function announceCountdown(count: number): void {
  const text = buildCountdownText(count);
  if (!text) return;
  playClip(`/audio/tts/phrase_${count}.mp3`);
}

export function announceCongrats(): void {
  playClip('/audio/tts/phrase_complete.mp3');
}

/** Announce workout completion with an encouraging clip. */
export function announceEncouragingComplete(clipId: string): void {
  playClip(`/audio/tts/${clipId}.mp3`);
}

export function announceRest(seconds: number, nextExerciseName?: string): void {
  playClip('/audio/tts/phrase_rest.mp3');
}

/** Announce rest with an encouraging "nice work" clip followed by "Rest." */
export function announceEncouragingRest(clipId: string): void {
  playClipThen(`/audio/tts/${clipId}.mp3`, '/audio/tts/phrase_rest.mp3');
}

/** Play an encouraging phrase clip (halfway, finish, etc.). */
export function announceEncouragingPhrase(clipId: string): void {
  playClip(`/audio/tts/${clipId}.mp3`);
}

export function announceGetReady(seconds: number, firstExerciseName?: string): void {
  playClip('/audio/tts/phrase_get_ready.mp3');
}

/** Announce "Next move [name], get ready." during rest period. */
export function announceRestCountdown(nextExerciseId: string): void {
  playClip(resolveRestCountdownClip(nextExerciseId));
}

/** Announce pro tip mid-exercise. */
export function announceProTip(exerciseId: string): void {
  playClip(resolveProTipClip(exerciseId));
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);
}
