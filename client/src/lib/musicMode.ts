/**
 * Music Mode — manages background music preference for workouts.
 *
 * Two modes:
 *   - 'on':  lofi background music plays during workouts (default)
 *   - 'off': no music (use this if user has Spotify or similar already running)
 *
 * Persisted in localStorage under 'workout_music_mode'.
 */

export type MusicMode = 'on' | 'off';

const MUSIC_MODE_KEY = 'workout_music_mode';

/** Read the persisted music mode. Falls back to 'on'. */
export function getMusicMode(): MusicMode {
  if (typeof window === 'undefined') return 'on';
  const stored = localStorage.getItem(MUSIC_MODE_KEY);
  if (stored === 'on' || stored === 'off') return stored;
  return 'on';
}

/** Persist the music mode to localStorage. */
export function setMusicMode(mode: MusicMode): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MUSIC_MODE_KEY, mode);
}
