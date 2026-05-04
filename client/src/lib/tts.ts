/**
 * Workout Renderer — Text-to-Speech Utilities
 *
 * Pre-generated OpenAI TTS MP3 clips in /audio/tts/
 * Pure builder functions are kept for testability (unit tests).
 *
 * Multi-language support:
 *   English clips: {id}.mp3 (no suffix)
 *   Other langs:   {id}_{lang}.mp3 (e.g., push_up_zh-TW.mp3)
 *   Call setTTSLang() once at app init to set the active language.
 */

import { getVoiceMode } from './voiceMode';

// ─── TTS Debug Log ──────────────────────────────────────────────────────────

interface TTSLogEntry {
  timestamp: number;
  type: 'play' | 'cancel' | 'error' | 'skip';
  src?: string;
  reason?: string;
  voiceMode?: string;
  lang?: string;
}

const _ttsLog: TTSLogEntry[] = [];
const MAX_LOG_ENTRIES = 200;

function ttsDebug(entry: Omit<TTSLogEntry, 'timestamp'>): void {
  const fullEntry = { ...entry, timestamp: Date.now() };
  _ttsLog.push(fullEntry);
  if (_ttsLog.length > MAX_LOG_ENTRIES) _ttsLog.shift();
  if (entry.type === 'error') {
    console.warn(`[TTS] ${entry.reason} — ${entry.src}`);
  }
  // Track conflict counts for session summary (sent once on page unload)
  if (entry.type === 'cancel' || entry.type === 'error') {
    _sessionConflictCount++;
  }
}

/** Session-level conflict summary — sent once on page unload instead of per-clip.
 *  Reduces LogFlare volume from ~500 events/day to ~1 per session. (#83) */
let _sessionConflictCount = 0;

/** Reset session conflict count — test helper only */
export function _resetSessionConflicts(): void { _sessionConflictCount = 0; }

/** Get session conflict count — for testing */
export function _getSessionConflictCount(): number { return _sessionConflictCount; }

/* v8 ignore start -- fire-and-forget session summary, tested via e2e */
function _sendSessionSummary(): void {
  if (_sessionConflictCount === 0) return;
  const cancels = _ttsLog.filter(e => e.type === 'cancel').length;
  const errors = _ttsLog.filter(e => e.type === 'error').length;
  fetch('/api/tts-alert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      alerts: [{
        type: 'session_summary',
        cancelCount: cancels,
        errorCount: errors,
        totalEvents: _ttsLog.length,
        lang: _currentLang,
        timestamp: Date.now(),
      }],
    }),
  }).catch(() => {});
}

if (typeof window !== 'undefined') {
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') _sendSessionSummary();
  });
}
/* v8 ignore stop */

/** Get the TTS debug log — call from browser console: getTTSDebugLog() */
export function getTTSDebugLog(): TTSLogEntry[] {
  return [..._ttsLog];
}

/** Expose on window for browser console access */
if (typeof window !== 'undefined') {
  (window as any).getTTSDebugLog = getTTSDebugLog;
}

// ─── Language-aware clip resolution ─────────────────────────────────────────

let _currentLang: string = 'en';

/** Set the active language for TTS clip resolution. Call once at app init. */
export function setTTSLang(lang: string): void {
  _currentLang = lang;
}

/** Get the current TTS language. */
export function getTTSLang(): string {
  return _currentLang;
}

/** Returns '' for English, '_{lang}' for others. Used in clip path resolution. */
function langSuffix(): string {
  return _currentLang === 'en' ? '' : `_${_currentLang}`;
}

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
    if (nearestRep !== null) return `/audio/tts/${exerciseId}_${nearestRep}r${langSuffix()}.mp3`;
    return `/audio/tts/${exerciseId}${langSuffix()}.mp3`;
  }
  const nearestDur = nearestIn(durationSec, COMMON_DURATIONS);
  if (nearestDur !== null) return `/audio/tts/${exerciseId}_${nearestDur}s${langSuffix()}.mp3`;
  return `/audio/tts/${exerciseId}${langSuffix()}.mp3`;
}

/** Resolve rest countdown clip path. */
export function resolveRestCountdownClip(nextExerciseId: string): string {
  return `/audio/tts/rest_next_${nextExerciseId}${langSuffix()}.mp3`;
}

/** Resolve pro tip clip path. */
export function resolveProTipClip(exerciseId: string): string {
  return `/audio/tts/${exerciseId}_tip${langSuffix()}.mp3`;
}

/** Resolve description clip path. */
export function resolveDescClip(exerciseId: string): string {
  return `/audio/tts/${exerciseId}_desc${langSuffix()}.mp3`;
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

/**
 * Check if there's enough rest time to play the exercise description during rest.
 * Only in encouraging mode. Needs: desc clip duration + countdown clip duration + 5s buffer.
 * Falls back to false if desc clip not in manifest.
 */
export function shouldPlayDescDuringRest(
  restDurationSec: number,
  nextExerciseId: string,
): boolean {
  const descKey = `${nextExerciseId}_desc${langSuffix()}`.replace('.mp3', '');
  const descDuration = getClipDuration(descKey);
  // If manifest returned fallback (2.5s), clip likely doesn't exist yet — skip
  if (descDuration === 2.5 && !_manifest?.[descKey]) return false;
  const countdownKey = `rest_next_${nextExerciseId}${langSuffix()}`;
  const countdownDuration = getClipDuration(countdownKey);
  // Timeline: desc starts at t=3, next_countdown starts at rest - ceil(countdownDuration + 4)
  // Need desc to finish before next_countdown starts: 3 + descDuration < rest - ceil(countdownDuration + 4)
  // With 1s safety buffer between desc end and countdown start
  const descEnd = 3 + descDuration;
  const countdownStart = restDurationSec - Math.ceil(countdownDuration + 4);
  return countdownStart - descEnd >= 1; // at least 1s gap
}

// ─── Encouraging cue scheduler (pure, testable) ─────────────────────────────

/** Estimated announcement durations (seconds) — fallback for when manifest unavailable */
const ANNOUNCE_DURATION_BILATERAL = 2.5; // single clip: "Push-Up. 30 seconds." (English)
const ANNOUNCE_DURATION_UNILATERAL = 5;  // two clips: "The left side." + "Bulgarian Split Squat. 15 seconds." (English)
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
 * Resolve the actual announcement clip duration from manifest.
 * Handles: {exerciseId}_{duration}s_{lang}.mp3 or {exerciseId}_{reps}r_{lang}.mp3
 * Falls back to estimated duration if manifest unavailable.
 */
export function resolveAnnouncementDuration(
  exerciseId: string,
  durationSec: number,
  reps?: number,
  isUnilateral?: boolean,
): number {
  // Try to find the exact clip in manifest
  let clipKey: string | null = null;

  if (reps !== undefined) {
    const nearestRep = nearestIn(reps, COMMON_REPS);
    if (nearestRep !== null) {
      clipKey = `${exerciseId}_${nearestRep}r${langSuffix()}`;
    }
  } else {
    const nearestDur = nearestIn(durationSec, COMMON_DURATIONS);
    if (nearestDur !== null) {
      clipKey = `${exerciseId}_${nearestDur}s${langSuffix()}`;
    }
  }

  if (!clipKey) clipKey = `${exerciseId}${langSuffix()}`;

  const clipDuration = getClipDuration(clipKey);

  // If unilateral, add the "the left/right side" clip duration
  if (isUnilateral) {
    const sideDuration = getClipDuration(`phrase_the_left_side${langSuffix()}`);
    return clipDuration + sideDuration;
  }

  return clipDuration;
}

/**
 * Determine which encouraging cues to play and when, given exercise duration
 * and whether it's unilateral (longer announcement).
 *
 * Guarantees no cue overlaps with the announcement or with other cues.
 *
 * @param totalDurationSec total exercise duration in seconds
 * @param isUnilateral whether the exercise is unilateral (left/right sides)
 * @param announcementDuration optional actual announcement duration (from manifest). If not provided, uses estimate.
 */
export function scheduleEncouragingCues(
  totalDurationSec: number,
  isUnilateral: boolean,
  announcementDuration?: number,
): EncouragingCueSchedule {
  const announceDur = announcementDuration ?? (isUnilateral ? ANNOUNCE_DURATION_UNILATERAL : ANNOUNCE_DURATION_BILATERAL);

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

/** Reset manifest cache — test helper only */
export function _resetManifest(): void { _manifest = null; }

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
  secPerRep: number = 3,
): string {
  if (mode === 'reps' && reps !== undefined) {
    const estSec = reps * secPerRep;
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

// ─── TTS playback listeners ──────────────────────────────────────────────────
// Other audio sources (e.g. background music) can subscribe to TTS lifecycle
// events to "duck" their volume while a coach cue plays.

export interface TTSPlaybackListener {
  onStart?: () => void;
  onEnd?: () => void;
}

const _ttsListeners: TTSPlaybackListener[] = [];

/** Subscribe to TTS playback lifecycle. Returns an unsubscribe function. */
export function addTTSPlaybackListener(listener: TTSPlaybackListener): () => void {
  _ttsListeners.push(listener);
  return () => {
    const idx = _ttsListeners.indexOf(listener);
    if (idx >= 0) _ttsListeners.splice(idx, 1);
  };
}

function notifyTTSStart(): void {
  for (const l of _ttsListeners) l.onStart?.();
}
function notifyTTSEnd(): void {
  for (const l of _ttsListeners) l.onEnd?.();
}

// ─── Audio clip playback (primary path) ──────────────────────────────────────

let _currentAudio: HTMLAudioElement | null = null;

/**
 * Play a pre-generated MP3 clip.
 * Cancels any currently playing clip first.
 */
function playClip(src: string): void {
  if (typeof window === 'undefined') return;
  if (getVoiceMode() === 'mute') {
    ttsDebug({ type: 'skip', src, reason: 'muted', voiceMode: 'mute', lang: _currentLang });
    return;
  }
  if (_currentAudio) {
    ttsDebug({ type: 'cancel', src: (_currentAudio as any).src, reason: 'replaced by ' + src });
    _currentAudio.pause();
    _currentAudio = null;
  }
  const audio = new Audio(src);
  _currentAudio = audio;
  ttsDebug({ type: 'play', src, voiceMode: getVoiceMode(), lang: _currentLang });
  /* v8 ignore next 4 -- defensive error logging, triggered by browser Audio errors */
  audio.addEventListener('error', () => {
    ttsDebug({ type: 'error', src, reason: `Audio load failed (${audio.error?.code ?? 'unknown'})`, lang: _currentLang });
    if (_currentAudio === audio) _currentAudio = null;
    notifyTTSEnd();
  });
  audio.addEventListener('ended', () => {
    if (_currentAudio === audio) _currentAudio = null;
    notifyTTSEnd();
  });
  notifyTTSStart();
  /* v8 ignore next 3 -- defensive error logging */
  audio.play().catch((err) => {
    ttsDebug({ type: 'error', src, reason: err.message, lang: _currentLang });
    notifyTTSEnd();
  });
}

/**
 * Play two clips in sequence — first clip, then thenSrc once it ends.
 * Used for unilateral announcements: exercise name → "Left." / "Right."
 */
function playClipThen(src: string, thenSrc: string): void {
  if (typeof window === 'undefined') return;
  if (getVoiceMode() === 'mute') {
    ttsDebug({ type: 'skip', src, reason: 'muted', voiceMode: 'mute', lang: _currentLang });
    return;
  }
  if (_currentAudio) {
    ttsDebug({ type: 'cancel', src: (_currentAudio as any).src, reason: 'replaced by ' + src });
    _currentAudio.pause();
    _currentAudio = null;
  }
  const audio = new Audio(src);
  _currentAudio = audio;
  ttsDebug({ type: 'play', src, voiceMode: getVoiceMode(), lang: _currentLang });
  /* v8 ignore next 4 -- defensive error logging, triggered by browser Audio errors */
  audio.addEventListener('error', () => {
    ttsDebug({ type: 'error', src, reason: `Audio load failed (${audio.error?.code ?? 'unknown'})`, lang: _currentLang });
    if (_currentAudio === audio) _currentAudio = null;
    notifyTTSEnd();
  });
  audio.addEventListener('ended', () => {
    if (getVoiceMode() !== 'mute') {
      const next = new Audio(thenSrc);
      _currentAudio = next;
      ttsDebug({ type: 'play', src: thenSrc, voiceMode: getVoiceMode(), lang: _currentLang });
      /* v8 ignore next 4 -- defensive error logging */
      next.addEventListener('error', () => {
        ttsDebug({ type: 'error', src: thenSrc, reason: `Audio load failed (${next.error?.code ?? 'unknown'})`, lang: _currentLang });
        if (_currentAudio === next) _currentAudio = null;
        notifyTTSEnd();
      });
      next.addEventListener('ended', () => {
        if (_currentAudio === next) _currentAudio = null;
        notifyTTSEnd();
      });
      /* v8 ignore next 3 -- defensive error logging */
      next.play().catch((err) => {
        ttsDebug({ type: 'error', src: thenSrc, reason: err.message, lang: _currentLang });
        notifyTTSEnd();
      });
    } else {
      notifyTTSEnd();
    }
  });
  notifyTTSStart();
  /* v8 ignore next 3 -- defensive error logging */
  audio.play().catch((err) => {
    ttsDebug({ type: 'error', src, reason: err.message, lang: _currentLang });
    notifyTTSEnd();
  });
}

export function cancelSpeech(): void {
  if (_currentAudio) {
    _currentAudio.pause();
    _currentAudio = null;
    notifyTTSEnd();
  }
}

// ─── Announce functions (pre-generated MP3 clips) ────────────────────────────

/**
 * Announce an exercise start with duration/reps info.
 * Uses pre-generated compound clips (e.g., "Push-Up. 30 seconds.").
 */
export function announceExercise(
  name: string,
  mode: 'reps' | 'timer',
  reps?: number,
  durationSec?: number,
  exerciseId?: string,
  side?: 'left' | 'right',
): void {
  if (!exerciseId) return;
  const clipSrc = resolveExerciseStartClip(exerciseId, durationSec ?? 0, mode === 'reps' ? reps : undefined);
  if (side) {
    playClipThen(`/audio/tts/phrase_the_${side}_side${langSuffix()}.mp3`, clipSrc);
  } else {
    playClip(clipSrc);
  }
}

export function announceCountdown(count: number): void {
  const text = buildCountdownText(count);
  if (!text) return;
  playClip(`/audio/tts/phrase_${count}${langSuffix()}.mp3`);
}

export function announceCongrats(): void {
  playClip(`/audio/tts/phrase_complete${langSuffix()}.mp3`);
}

/** Announce workout completion with an encouraging clip. */
export function announceEncouragingComplete(clipId: string): void {
  playClip(`/audio/tts/${clipId}.mp3`);
}

export function announceRest(seconds: number, nextExerciseName?: string): void {
  playClip(`/audio/tts/phrase_rest${langSuffix()}.mp3`);
}

/** Announce rest with an encouraging "nice work" clip followed by "Rest." */
export function announceEncouragingRest(clipId: string): void {
  playClipThen(`/audio/tts/${clipId}${langSuffix()}.mp3`, `/audio/tts/phrase_rest${langSuffix()}.mp3`);
}

/** Play an encouraging phrase clip (halfway, finish, etc.). */
export function announceEncouragingPhrase(clipId: string): void {
  playClip(`/audio/tts/${clipId}${langSuffix()}.mp3`);
}

export function announceGetReady(seconds: number, firstExerciseName?: string): void {
  playClip(`/audio/tts/phrase_get_ready${langSuffix()}.mp3`);
}

/** Announce "Next move [name], get ready." during rest period. */
export function announceRestCountdown(nextExerciseId: string): void {
  playClip(resolveRestCountdownClip(nextExerciseId));
}

/** Announce pro tip mid-exercise. */
export function announceProTip(exerciseId: string): void {
  playClip(resolveProTipClip(exerciseId));
}

/** Announce exercise description during rest (encouraging mode only). */
export function announceDescDuringRest(nextExerciseId: string): void {
  playClip(resolveDescClip(nextExerciseId));
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'Audio' in window;
}
