/**
 * Workout Music — Background Track Registry
 *
 * Categorized lofi tracks played behind workouts. Two categories:
 *   - main:    heavy lifting / general workout vibe (4 tracks)
 *   - stretch: mobility / cooldown vibe (2 tracks)
 *
 * Audio files live in client/public/audio/music/{category}/{slug}.m4a
 * and are served at /audio/music/{category}/{slug}.m4a.
 *
 * Adding a track:
 *   1. Drop the .m4a in the right category folder.
 *   2. Add an entry to MUSIC_TRACKS below with a unique id (slug).
 *   3. Done — musicPlayer picks it up via getTracksByCategory().
 *
 * Format choice: AAC (.m4a) at ~128kbps. Smaller than mp3 at same quality;
 * native-supported on every modern browser including iOS Safari.
 */

export type MusicCategory = 'main' | 'stretch';

export interface MusicTrack {
  /** Unique slug (also the filename stem). Used for identity in shuffle history. */
  id: string;
  /** Human-readable title (for debug / future UI). */
  title: string;
  /** Category — drives when this track plays. */
  category: MusicCategory;
  /** Public URL path to the .m4a file. */
  src: string;
}

const MUSIC_BASE = '/audio/music';

function track(category: MusicCategory, id: string, title: string): MusicTrack {
  return { id, title, category, src: `${MUSIC_BASE}/${category}/${id}.m4a` };
}

export const MUSIC_TRACKS: readonly MusicTrack[] = [
  // ─── Main: heavy lifting / general workout (4 tracks) ─────────────────────
  track('main', 'shadow-session',      'Shadow Session'),
  track('main', 'deep-focus-flow',     'Deep Focus Flow'),
  track('main', 'early-morning-grind', 'Early Morning Grind'),
  track('main', 'grounded-rhythm',     'Grounded Rhythm'),

  // ─── Stretch: mobility / cooldown (2 tracks) ──────────────────────────────
  track('stretch', 'golden-hour-mobility', 'Golden Hour Mobility'),
  track('stretch', 'breath-and-stillness', 'Breath and Stillness'),
] as const;

/** All tracks in the given category, in registry order. */
export function getTracksByCategory(category: MusicCategory): MusicTrack[] {
  return MUSIC_TRACKS.filter((t) => t.category === category);
}

/** Look up a track by id; returns undefined if unknown. */
export function getTrackById(id: string): MusicTrack | undefined {
  return MUSIC_TRACKS.find((t) => t.id === id);
}
