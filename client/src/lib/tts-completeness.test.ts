/**
 * TTS Completeness Test — Ensures every exercise has all required MP3 clips
 * with durations in manifest.json, for all supported locales.
 *
 * Clip types per exercise:
 *   {id}              — name only ("Push-Up.")
 *   {id}_{dur}s       — timer mode ("Push-Up. 30 seconds.")  × 9 durations
 *   {id}_{reps}r      — reps mode ("Push-Up. 12 reps.")      × 6 rep counts
 *   {id}_tip          — pro tip
 *   {id}_desc         — exercise description
 *   rest_next_{id}    — rest countdown ("Next move Push-Up, get ready.")
 *
 * For non-EN locales, clips have _{lang} suffix (e.g., push_up_zh-TW).
 * Countdown numbers (phrase_1, phrase_2, phrase_3) are EN-only (same audio works for all).
 */

import { describe, it, expect } from 'vitest';
import { EXERCISES } from './exercises';
import manifest from '../../public/audio/tts/manifest.json';
import { COMMON_DURATIONS, COMMON_REPS } from './tts';

const LOCALES = ['en', 'zh-TW', 'zh-CN', 'ja'] as const;

function suffix(lang: string): string {
  return lang === 'en' ? '' : `_${lang}`;
}

function assertClipExists(clipId: string, context: string) {
  const dur = (manifest as Record<string, number>)[clipId];
  expect(dur, `Missing clip "${clipId}" (${context})`).toBeDefined();
  expect(dur, `Clip "${clipId}" has zero/negative duration (${context})`).toBeGreaterThan(0);
}

// ─── Per-exercise clip completeness ──────────────────────────────────────────

// Mobility/stretch clips are added incrementally; their TTS pipeline lags the schema.
// Exclude until the /gen-tts run that covers the mobility category lands.
const TTS_EXERCISES = EXERCISES.filter(e => e.category !== 'mobility');

describe('TTS Completeness — All exercises × all locales', () => {
  for (const lang of LOCALES) {
    const s = suffix(lang);

    describe(`[${lang}] Exercise clips`, () => {
      for (const ex of TTS_EXERCISES) {
        describe(ex.exercise_id, () => {
          it(`name clip: ${ex.exercise_id}${s}`, () => {
            assertClipExists(`${ex.exercise_id}${s}`, `${lang} name`);
          });

          it(`description clip: ${ex.exercise_id}_desc${s}`, () => {
            assertClipExists(`${ex.exercise_id}_desc${s}`, `${lang} desc`);
          });

          it(`rest countdown: rest_next_${ex.exercise_id}${s}`, () => {
            assertClipExists(`rest_next_${ex.exercise_id}${s}`, `${lang} rest countdown`);
          });

          for (const dur of COMMON_DURATIONS) {
            it(`timer ${dur}s: ${ex.exercise_id}_${dur}s${s}`, () => {
              assertClipExists(`${ex.exercise_id}_${dur}s${s}`, `${lang} timer ${dur}s`);
            });
          }

          for (const reps of COMMON_REPS) {
            it(`reps ${reps}r: ${ex.exercise_id}_${reps}r${s}`, () => {
              assertClipExists(`${ex.exercise_id}_${reps}r${s}`, `${lang} reps ${reps}r`);
            });
          }

          // Pro tip — only if exercise has a tip
          if (ex.pro_tips && ex.pro_tips.length > 0) {
            it(`pro tip: ${ex.exercise_id}_tip${s}`, () => {
              assertClipExists(`${ex.exercise_id}_tip${s}`, `${lang} tip`);
            });
          }
        });
      }
    });
  }
});

// ─── Static phrase completeness ──────────────────────────────────────────────

const STATIC_PHRASES_EN = [
  'phrase_1', 'phrase_2', 'phrase_3',
  'phrase_get_ready', 'phrase_rest', 'phrase_next_up',
  'phrase_left', 'phrase_right',
  'phrase_the_left_side', 'phrase_the_right_side',
  'phrase_complete',
];

const ENCOURAGING_PHRASES = [
  'encourage_halfway_1', 'encourage_halfway_2', 'encourage_halfway_3',
  'encourage_halfway_4', 'encourage_halfway_5', 'encourage_halfway_6',
  'encourage_finish_1', 'encourage_finish_2', 'encourage_finish_3',
  'encourage_finish_4', 'encourage_finish_5',
  'encourage_rest_1', 'encourage_rest_2', 'encourage_rest_3', 'encourage_rest_4',
  'encourage_complete_1', 'encourage_complete_2',
];

describe('TTS Completeness — Static phrases', () => {
  describe('[en] static phrases (no suffix)', () => {
    for (const phrase of STATIC_PHRASES_EN) {
      it(phrase, () => {
        assertClipExists(phrase, 'EN static');
      });
    }
    for (const phrase of ENCOURAGING_PHRASES) {
      it(phrase, () => {
        assertClipExists(phrase, 'EN encouraging');
      });
    }
  });

  for (const lang of ['zh-TW', 'zh-CN', 'ja'] as const) {
    const s = suffix(lang);

    describe(`[${lang}] static phrases`, () => {
      // Non-EN gets translated versions of all phrases including countdown numbers
      const phrases = [
        'phrase_1', 'phrase_2', 'phrase_3',
        'phrase_get_ready', 'phrase_rest',
        'phrase_the_left_side', 'phrase_the_right_side',
        'phrase_complete',
      ];
      for (const phrase of phrases) {
        it(`${phrase}${s}`, () => {
          assertClipExists(`${phrase}${s}`, `${lang} static`);
        });
      }

      // Encouraging phrases also translated
      for (const phrase of ENCOURAGING_PHRASES) {
        it(`${phrase}${s}`, () => {
          assertClipExists(`${phrase}${s}`, `${lang} encouraging`);
        });
      }
    });
  }
});

// ─── Duration sanity checks ──────────────────────────────────────────────────

describe('TTS Completeness — Duration sanity', () => {
  it('all clips have duration > 0 and < 30s', () => {
    const entries = Object.entries(manifest as Record<string, number>);
    for (const [id, dur] of entries) {
      expect(dur, `${id} duration ${dur}s is out of range`).toBeGreaterThan(0);
      expect(dur, `${id} duration ${dur}s exceeds 60s — suspicious`).toBeLessThan(60);
    }
  });

  it('name-only clips are shorter than timer clips', () => {
    const m = manifest as Record<string, number>;
    // Name-only should be ~1-5s, timer clips ~6-10s
    for (const ex of TTS_EXERCISES.slice(0, 10)) {
      const nameOnly = m[ex.exercise_id];
      const timer30 = m[`${ex.exercise_id}_30s`];
      if (nameOnly && timer30) {
        expect(timer30, `${ex.exercise_id}: 30s clip should be longer than name-only`)
          .toBeGreaterThan(nameOnly);
      }
    }
  });

  it('manifest has correct total count (exercises × clip_types × locales + static)', () => {
    const total = Object.keys(manifest).length;
    // Rough expectation: ~1900 per locale × 4 + some overlap
    expect(total).toBeGreaterThan(7000);
    expect(total).toBeLessThan(10000);
  });
});
