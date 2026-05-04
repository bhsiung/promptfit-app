/**
 * Workout Music Player
 *
 * Plays lofi background tracks during a workout, swapping between 'main' and
 * 'stretch' categories as the workout phase changes.
 *
 * Design:
 *   - Event-driven, NOT time-locked. Pause/resume of the workout pauses the
 *     music too — there's no drift to worry about.
 *   - Shuffles within a category, no repeats until all tracks heard.
 *   - Crossfades between tracks (when one ends or category switches).
 *   - Supports audio "ducking": temporarily lowers volume while TTS plays.
 *
 * Volume defaults are intentionally quiet — TTS coach cues should always be
 * comfortably audible above the music.
 *
 * Tested via dependency injection (audioFactory + crossfadeMs=0).
 */

import { getTracksByCategory, type MusicCategory, type MusicTrack } from './musicAssets';

/** Subset of HTMLAudioElement we actually use — keeps tests easy to fake. */
export interface AudioLike {
  src: string;
  volume: number;
  currentTime: number;
  paused: boolean;
  loop: boolean;
  play(): Promise<void>;
  pause(): void;
  addEventListener(event: 'ended', handler: () => void): void;
  removeEventListener(event: 'ended', handler: () => void): void;
}

export interface MusicPlayerOptions {
  /** Inject your own audio constructor (used for tests). Defaults to `new Audio()`. */
  audioFactory?: (src: string) => AudioLike;
  /** Volume during normal playback (0..1). Default 0.4 — quiet enough not to fight TTS. */
  baseVolume?: number;
  /** Volume while ducked (TTS playing). Default 0.08 — almost gone. */
  duckedVolume?: number;
  /** Crossfade duration in ms when switching tracks/categories. Default 3000. */
  crossfadeMs?: number;
  /** Fade-out duration in ms when stop() is called. Default 2000. */
  fadeOutMs?: number;
  /** Fade duration in ms when duck()/unduck() is called. Default 200/400. */
  duckFadeMs?: number;
  unduckFadeMs?: number;
}

const DEFAULT_BASE_VOLUME = 0.4;
const DEFAULT_DUCKED_VOLUME = 0.08;
const DEFAULT_CROSSFADE_MS = 3000;
const DEFAULT_FADEOUT_MS = 2000;
const DEFAULT_DUCK_FADE_MS = 200;
const DEFAULT_UNDUCK_FADE_MS = 400;
const FADE_TICK_MS = 50; // animation tick rate for fades

/* v8 ignore next 4 -- thin wrapper around browser-native Audio; not exercised in unit tests (DI used instead) */
function defaultAudioFactory(src: string): AudioLike {
  // jsdom and modern browsers both have window.Audio
  return new Audio(src) as unknown as AudioLike;
}

export class WorkoutMusicPlayer {
  private readonly audioFactory: (src: string) => AudioLike;
  private readonly baseVolume: number;
  private readonly duckedVolume: number;
  private readonly crossfadeMs: number;
  private readonly fadeOutMs: number;
  private readonly duckFadeMs: number;
  private readonly unduckFadeMs: number;

  /** Currently playing audio (null = nothing playing). */
  private current: AudioLike | null = null;
  /** Track metadata for `current`. */
  private currentTrack: MusicTrack | null = null;
  /** Active category. */
  private currentCategory: MusicCategory | null = null;
  /** Shuffle queue — tracks remaining for the current category. */
  private queue: MusicTrack[] = [];
  /** Whether duck() has been called (volume target = duckedVolume). */
  private isDucked = false;
  /** Active fade timers, so we can cancel mid-flight. */
  private fadeTimers = new Set<ReturnType<typeof setInterval>>();
  /** Bound 'ended' handlers per audio so we can remove them on cleanup. */
  private endedHandlers = new WeakMap<AudioLike, () => void>();

  constructor(opts: MusicPlayerOptions = {}) {
    this.audioFactory = opts.audioFactory ?? defaultAudioFactory;
    this.baseVolume = opts.baseVolume ?? DEFAULT_BASE_VOLUME;
    this.duckedVolume = opts.duckedVolume ?? DEFAULT_DUCKED_VOLUME;
    this.crossfadeMs = opts.crossfadeMs ?? DEFAULT_CROSSFADE_MS;
    this.fadeOutMs = opts.fadeOutMs ?? DEFAULT_FADEOUT_MS;
    this.duckFadeMs = opts.duckFadeMs ?? DEFAULT_DUCK_FADE_MS;
    this.unduckFadeMs = opts.unduckFadeMs ?? DEFAULT_UNDUCK_FADE_MS;
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  /**
   * Begin (or switch to) playback in the given category.
   * No-op if already playing in this category.
   */
  start(category: MusicCategory): void {
    if (this.currentCategory === category && this.current) return;
    if (this.currentCategory === null) {
      this.currentCategory = category;
      this.refillQueue();
      this.playNext({ crossfadeMs: 0 });
    } else {
      this.switchTo(category);
    }
  }

  /**
   * Switch to a different category, crossfading from the current track.
   * No-op if target equals current category.
   */
  switchTo(category: MusicCategory, opts: { crossfadeMs?: number } = {}): void {
    if (this.currentCategory === category && this.current) return;
    this.currentCategory = category;
    this.refillQueue();
    this.playNext({ crossfadeMs: opts.crossfadeMs ?? this.crossfadeMs });
  }

  /** Pause current playback. */
  pause(): void {
    if (this.current) this.current.pause();
  }

  /** Resume paused playback. No-op if nothing has started. */
  resume(): void {
    if (this.current) {
      this.current.play().catch(() => {
        /* autoplay can fail silently — UI shouldn't break */
      });
    }
  }

  /**
   * Stop playback entirely (fade out, clear state).
   * After stop(), start() can be called again.
   */
  stop(opts: { fadeMs?: number } = {}): void {
    const fadeMs = opts.fadeMs ?? this.fadeOutMs;
    const audio = this.current;
    this.cleanupAudio(audio);
    this.current = null;
    this.currentTrack = null;
    this.currentCategory = null;
    this.queue = [];
    if (audio) {
      this.fadeVolume(audio, 0, fadeMs, () => audio.pause());
    }
  }

  /** Lower volume to duckedVolume (call when TTS is about to play). */
  duck(): void {
    this.isDucked = true;
    if (this.current) this.fadeVolume(this.current, this.duckedVolume, this.duckFadeMs);
  }

  /** Restore baseVolume (call when TTS finishes). */
  unduck(): void {
    this.isDucked = false;
    if (this.current) this.fadeVolume(this.current, this.baseVolume, this.unduckFadeMs);
  }

  /** Whether audio is currently playing (i.e. not paused, has track). */
  isPlaying(): boolean {
    return !!this.current && !this.current.paused;
  }

  /** Currently playing track (or null). */
  getCurrentTrack(): MusicTrack | null {
    return this.currentTrack;
  }

  /** Current category (or null). */
  getCategory(): MusicCategory | null {
    return this.currentCategory;
  }

  // ── Internals ──────────────────────────────────────────────────────────────

  /** Pick the next track from queue, refilling + reshuffling when empty. */
  private nextTrack(): MusicTrack | null {
    if (this.queue.length === 0) this.refillQueue();
    return this.queue.shift() ?? null;
  }

  /**
   * Refill the shuffle queue with all tracks in the current category, shuffled.
   * If we're refilling mid-stream (a track is currently playing), exclude that
   * track so it doesn't replay back-to-back.
   */
  private refillQueue(): void {
    /* v8 ignore next 4 -- defensive guard; all public callers set currentCategory first */
    if (!this.currentCategory) {
      this.queue = [];
      return;
    }
    let pool = getTracksByCategory(this.currentCategory).slice();
    // Avoid back-to-back repeat of the currently playing track
    if (this.currentTrack && pool.length > 1) {
      pool = pool.filter((t) => t.id !== this.currentTrack!.id);
    }
    this.queue = shuffle(pool);
  }

  /**
   * Play the next track from the queue, optionally crossfading from the current.
   */
  private playNext(opts: { crossfadeMs: number }): void {
    const track = this.nextTrack();
    if (!track) return;

    const previous = this.current;
    const next = this.audioFactory(track.src);
    next.volume = 0;

    const handleEnded = () => this.playNext({ crossfadeMs: this.crossfadeMs });
    next.addEventListener('ended', handleEnded);
    this.endedHandlers.set(next, handleEnded);

    this.current = next;
    this.currentTrack = track;

    next.play().catch(() => {
      /* autoplay restriction — caller must invoke after a user gesture */
    });

    const targetVolume = this.isDucked ? this.duckedVolume : this.baseVolume;

    if (opts.crossfadeMs > 0 && previous) {
      this.fadeVolume(previous, 0, opts.crossfadeMs, () => {
        previous.pause();
        this.cleanupAudio(previous);
      });
      this.fadeVolume(next, targetVolume, opts.crossfadeMs);
    } else {
      // Instant swap: pause old, set new to target volume
      if (previous) {
        previous.pause();
        this.cleanupAudio(previous);
      }
      next.volume = targetVolume;
    }
  }

  /** Linearly ramp `audio.volume` to `target` over `ms`, then call onDone. */
  private fadeVolume(audio: AudioLike, target: number, ms: number, onDone?: () => void): void {
    if (ms <= 0) {
      audio.volume = target;
      onDone?.();
      return;
    }
    const start = audio.volume;
    const startTime = Date.now();
    const tick = setInterval(() => {
      const t = Math.min(1, (Date.now() - startTime) / ms);
      audio.volume = start + (target - start) * t;
      if (t >= 1) {
        clearInterval(tick);
        this.fadeTimers.delete(tick);
        onDone?.();
      }
    }, FADE_TICK_MS);
    this.fadeTimers.add(tick);
  }

  /** Remove listener bookkeeping for an audio element. */
  private cleanupAudio(audio: AudioLike | null): void {
    if (!audio) return;
    const handler = this.endedHandlers.get(audio);
    if (handler) {
      audio.removeEventListener('ended', handler);
      this.endedHandlers.delete(audio);
    }
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
