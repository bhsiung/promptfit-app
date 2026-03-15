/**
 * Workout Renderer — Text-to-Speech Utilities
 *
 * Primary: pre-generated OpenAI TTS MP3 clips in /audio/tts/
 * Fallback: Web Speech API (SpeechSynthesis) when no exerciseId is provided
 *
 * Pure builder functions are kept for testability (unit tests).
 */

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
 * Announce an exercise.
 * - With exerciseId: plays /audio/tts/{exerciseId}.mp3, then phrase_left/right if unilateral
 * - Without exerciseId: falls back to browser TTS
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
    const clipSrc = `/audio/tts/${exerciseId}.mp3`;
    if (side) {
      playClipThen(clipSrc, `/audio/tts/phrase_${side}.mp3`);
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

export function announceRest(seconds: number, nextExerciseName?: string): void {
  playClip('/audio/tts/phrase_rest.mp3');
}

export function announceGetReady(seconds: number, firstExerciseName?: string): void {
  playClip('/audio/tts/phrase_get_ready.mp3');
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);
}
