/**
 * useWorkoutMusic — Background music orchestrator for the workout player.
 *
 * Subscribes to the workout's playback state and switches between music
 * categories (main vs stretch) based on the current exercise's category.
 * Also wires up audio ducking so background music dims while TTS plays.
 *
 * Architecture:
 *   - Single module-level WorkoutMusicPlayer singleton (one per app).
 *   - Reacts to phase changes:
 *       countdown / playing / rest  →  start or switchTo(category)
 *       paused                      →  pause music
 *       idle / completed            →  stop music (fade out)
 *   - Category resolved from currentStep.exercise_id via getExercise().
 *     Stretch exercises → 'stretch' playlist; everything else → 'main'.
 *   - The user's first start() must happen during a user-gesture handler
 *     (e.g. tapping "Begin"), which is why we don't auto-start on idle.
 */

import { useEffect } from 'react';
import { WorkoutMusicPlayer } from '@/lib/musicPlayer';
import { getExercise } from '@/lib/exercises';
import { addTTSPlaybackListener } from '@/lib/tts';
import type { PlaybackStatus } from '@/hooks/useWorkoutPlayer';
import type { MusicCategory } from '@/lib/musicAssets';
import type { MusicMode } from '@/lib/musicMode';

let _player: WorkoutMusicPlayer | null = null;
let _ttsUnsub: (() => void) | null = null;

function getPlayer(): WorkoutMusicPlayer {
  if (!_player) {
    _player = new WorkoutMusicPlayer();
    // Wire TTS ducking once per app lifetime
    _ttsUnsub = addTTSPlaybackListener({
      onStart: () => _player?.duck(),
      onEnd: () => _player?.unduck(),
    });
  }
  return _player;
}

/** Resolve the music category for the currently-playing exercise. */
function categoryForExercise(exerciseId: string | undefined): MusicCategory {
  if (!exerciseId) return 'main';
  return getExercise(exerciseId)?.category === 'stretch' ? 'stretch' : 'main';
}

export interface UseWorkoutMusicArgs {
  status: PlaybackStatus;
  exerciseId: string | undefined;
  mode: MusicMode;
}

export function useWorkoutMusic({ status, exerciseId, mode }: UseWorkoutMusicArgs): void {
  useEffect(() => {
    // When music is off, don't construct the player or subscribe to TTS —
    // just stop whatever was already playing (if anything).
    if (mode === 'off') {
      _player?.stop();
      return;
    }

    const player = getPlayer();

    switch (status) {
      case 'idle':
      case 'completed':
        player.stop();
        return;

      case 'paused':
        player.pause();
        return;

      case 'countdown':
        // Workout about to begin — kick off main playlist (gives user a
        // moment of music before the first exercise calls in).
        if (player.getCategory() === null) {
          player.start('main');
        } else {
          player.resume();
        }
        return;

      case 'playing':
      case 'rest': {
        const category = categoryForExercise(exerciseId);
        if (player.getCategory() === null) {
          player.start(category);
        } else if (player.getCategory() !== category) {
          player.switchTo(category);
        } else {
          player.resume();
        }
        return;
      }
    }
  }, [status, exerciseId, mode]);

  // Cleanup on full unmount: stop music + drop the TTS subscription so
  // re-mounts (e.g. SPA route changes) start clean.
  useEffect(() => {
    return () => {
      _player?.stop({ fadeMs: 0 });
      _ttsUnsub?.();
      _ttsUnsub = null;
      _player = null;
    };
  }, []);
}
