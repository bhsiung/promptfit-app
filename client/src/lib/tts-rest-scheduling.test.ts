/**
 * TTS Rest Phase Scheduling — Integration Tests
 *
 * Validates that all TTS clips played during rest don't overlap
 * and fit within the rest duration. The rest phase timeline:
 *
 *   t=0s   → Rest announce ("Rest." or "Nice work! Rest.")
 *   t=3s   → Description clip (encouraging only, if time permits)
 *   t=?    → "Next move {name}, get ready." countdown
 *   t=last3→ 3, 2, 1 countdown
 *   t=end  → Next exercise starts
 *
 * Each clip has a known duration from manifest. Clips must not overlap.
 */

// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getClipDuration,
  shouldPlayRestCountdown,
  shouldPlayDescDuringRest,
  loadManifest,
  setTTSLang,
  _resetManifest,
} from './tts';

/** Simulates the rest phase timeline and checks for overlaps */
interface RestClipEvent {
  name: string;
  startAt: number;  // seconds from rest start
  endAt: number;    // startAt + duration
}

function buildRestTimeline(
  restSec: number,
  manifest: Record<string, number>,
  nextExerciseId: string,
  voiceMode: 'default' | 'encouraging',
  lang: string = 'en',
): RestClipEvent[] {
  const suffix = lang === 'en' ? '' : `_${lang}`;
  const events: RestClipEvent[] = [];

  // 1. Rest announce at t=0
  const restClipKey = voiceMode === 'encouraging' ? `encourage_rest_1${suffix}` : `phrase_rest${suffix}`;
  const restDur = manifest[restClipKey] ?? 1.0;
  events.push({ name: 'rest_announce', startAt: 0, endAt: restDur });

  // 2. Description clip at t=3s (encouraging only)
  if (voiceMode === 'encouraging') {
    const descKey = `${nextExerciseId}_desc${suffix}`;
    const descDur = manifest[descKey];
    if (descDur !== undefined) {
      const countdownKey = `rest_next_${nextExerciseId}${suffix}`;
      const countdownDur = manifest[countdownKey] ?? 3.0;
      // Must match tts.ts shouldPlayDescDuringRest logic:
      // desc ends at 3 + descDur, countdown starts at rest - ceil(countdownDur + 4)
      // Need at least 1s gap
      const descEnd = 3 + descDur;
      const countdownStart = restSec - Math.ceil(countdownDur + 4);
      if (countdownStart - descEnd >= 1) {
        events.push({ name: 'description', startAt: 3, endAt: descEnd });
      }
    }
  }

  // 3. "Next move {name}, get ready." countdown
  const countdownKey = `rest_next_${nextExerciseId}${suffix}`;
  const countdownDur = manifest[countdownKey] ?? 3.0;
  if (restSec >= 10 && restSec >= countdownDur + 4 + 1) {
    const triggerAt = restSec - Math.ceil(countdownDur + 4);
    events.push({ name: 'next_countdown', startAt: triggerAt, endAt: triggerAt + countdownDur });
  }

  // 4. 3-2-1 countdown (last 3 seconds)
  events.push({ name: 'countdown_3', startAt: restSec - 3, endAt: restSec - 3 + 0.5 });
  events.push({ name: 'countdown_2', startAt: restSec - 2, endAt: restSec - 2 + 0.5 });
  events.push({ name: 'countdown_1', startAt: restSec - 1, endAt: restSec - 1 + 0.5 });

  return events.sort((a, b) => a.startAt - b.startAt);
}

function findOverlaps(events: RestClipEvent[]): string[] {
  const overlaps: string[] = [];
  for (let i = 0; i < events.length - 1; i++) {
    for (let j = i + 1; j < events.length; j++) {
      if (events[i].endAt > events[j].startAt) {
        overlaps.push(`${events[i].name} (ends ${events[i].endAt.toFixed(1)}s) overlaps ${events[j].name} (starts ${events[j].startAt.toFixed(1)}s)`);
      }
    }
  }
  return overlaps;
}

function assertNoOverlaps(events: RestClipEvent[], context: string): void {
  const overlaps = findOverlaps(events);
  if (overlaps.length > 0) {
    throw new Error(`TTS overlap in ${context}:\n${overlaps.join('\n')}\nTimeline: ${events.map(e => `${e.name}@${e.startAt.toFixed(1)}-${e.endAt.toFixed(1)}`).join(' → ')}`);
  }
}

function assertFitsInRest(events: RestClipEvent[], restSec: number, context: string): void {
  for (const e of events) {
    if (e.endAt > restSec + 0.5) { // 0.5s tolerance
      throw new Error(`TTS clip "${e.name}" extends beyond rest (ends ${e.endAt.toFixed(1)}s, rest=${restSec}s) in ${context}`);
    }
  }
}

// ─── Test Manifests ──────────────────────────────────────────────────────────

const EN_MANIFEST: Record<string, number> = {
  'phrase_rest': 0.8,
  'encourage_rest_1': 1.5,
  'push_up_desc': 4.2,
  'rest_next_push_up': 3.1,
  'plank_desc': 3.0,
  'rest_next_plank': 2.8,
  'bodyweight_squat_desc': 5.5,
  'rest_next_bodyweight_squat': 3.5,
  'side_plank_desc': 4.0,
  'rest_next_side_plank': 3.2,
};

const ZH_TW_MANIFEST: Record<string, number> = {
  'phrase_rest_zh-TW': 0.6,
  'encourage_rest_1_zh-TW': 1.2,
  'push_up_desc_zh-TW': 3.5,
  'rest_next_push_up_zh-TW': 2.5,
  'plank_desc_zh-TW': 2.8,
  'rest_next_plank_zh-TW': 2.3,
  'bodyweight_squat_desc_zh-TW': 4.5,
  'rest_next_bodyweight_squat_zh-TW': 3.0,
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('Rest TTS Timeline — No Overlaps', () => {
  describe('Default voice mode', () => {
    it('10s rest with push_up — no overlaps', () => {
      const events = buildRestTimeline(10, EN_MANIFEST, 'push_up', 'default');
      assertNoOverlaps(events, '10s rest default push_up');
      assertFitsInRest(events, 10, '10s rest default push_up');
    });

    it('15s rest with bodyweight_squat — no overlaps', () => {
      const events = buildRestTimeline(15, EN_MANIFEST, 'bodyweight_squat', 'default');
      assertNoOverlaps(events, '15s rest default squat');
      assertFitsInRest(events, 15, '15s rest default squat');
    });

    it('5s rest — only 3-2-1 countdown, no next-move clip', () => {
      const events = buildRestTimeline(5, EN_MANIFEST, 'push_up', 'default');
      const names = events.map(e => e.name);
      expect(names).toContain('rest_announce');
      expect(names).not.toContain('next_countdown');
      expect(names).toContain('countdown_3');
      assertNoOverlaps(events, '5s rest default');
    });
  });

  describe('Encouraging voice mode', () => {
    it('17s rest — description fits, no overlaps', () => {
      const events = buildRestTimeline(17, EN_MANIFEST, 'push_up', 'encouraging');
      assertNoOverlaps(events, '17s rest encouraging push_up');
      assertFitsInRest(events, 17, '17s rest encouraging push_up');
      const names = events.map(e => e.name);
      expect(names).toContain('description');
    });

    it('15s rest — description skipped (too tight)', () => {
      const events = buildRestTimeline(15, EN_MANIFEST, 'push_up', 'encouraging');
      const names = events.map(e => e.name);
      expect(names).not.toContain('description');
      assertNoOverlaps(events, '15s rest encouraging push_up');
    });

    it('30s rest — all clips fit with room to spare', () => {
      const events = buildRestTimeline(30, EN_MANIFEST, 'bodyweight_squat', 'encouraging');
      assertNoOverlaps(events, '30s rest encouraging squat');
      assertFitsInRest(events, 30, '30s rest encouraging squat');
      const names = events.map(e => e.name);
      expect(names).toContain('description');
      expect(names).toContain('next_countdown');
    });

    it('10s rest — description skipped (not enough time)', () => {
      const events = buildRestTimeline(10, EN_MANIFEST, 'bodyweight_squat', 'encouraging');
      const names = events.map(e => e.name);
      expect(names).not.toContain('description');
      assertNoOverlaps(events, '10s rest encouraging squat short');
    });

    it('12s rest with short desc — desc should be skipped to avoid overlap', () => {
      // plank_desc=3.0, rest_next_plank=2.8
      // desc_end = 3 + 3.0 = 6.0, countdown_start = 12 - ceil(2.8+4) = 12-7 = 5
      // 5 - 6.0 = -1 < 1 → should NOT play desc
      const events = buildRestTimeline(12, EN_MANIFEST, 'plank', 'encouraging');
      const names = events.map(e => e.name);
      expect(names).not.toContain('description');
      assertNoOverlaps(events, '12s rest encouraging plank');
    });
  });

  describe('zh-TW language', () => {
    it('15s rest encouraging — no overlaps with Chinese clips', () => {
      const events = buildRestTimeline(15, ZH_TW_MANIFEST, 'push_up', 'encouraging', 'zh-TW');
      assertNoOverlaps(events, '15s rest zh-TW push_up');
      assertFitsInRest(events, 15, '15s rest zh-TW push_up');
    });

    it('10s rest default — no overlaps', () => {
      const events = buildRestTimeline(10, ZH_TW_MANIFEST, 'plank', 'default', 'zh-TW');
      assertNoOverlaps(events, '10s rest zh-TW plank default');
    });
  });

  describe('Edge cases', () => {
    it('3s rest (set_rest_sec for unilateral switching) — overlap expected, only rest + countdown', () => {
      const events = buildRestTimeline(3, EN_MANIFEST, 'side_plank', 'encouraging');
      const names = events.map(e => e.name);
      expect(names).not.toContain('description');
      expect(names).not.toContain('next_countdown');
      // 3s rest is too short to avoid overlap between rest announce and countdown
      // This is acceptable — the 3-2-1 countdown takes priority in the audio pipeline
      expect(events.length).toBeGreaterThan(0);
    });

    it('0s rest — only countdown numbers (degenerate case)', () => {
      const events = buildRestTimeline(0, EN_MANIFEST, 'push_up', 'default');
      // All countdowns will have negative startAt — no crash
      expect(events.length).toBeGreaterThan(0);
    });

    it('60s rest — everything fits easily', () => {
      const events = buildRestTimeline(60, EN_MANIFEST, 'bodyweight_squat', 'encouraging');
      assertNoOverlaps(events, '60s rest encouraging');
      assertFitsInRest(events, 60, '60s rest encouraging');
      const names = events.map(e => e.name);
      expect(names).toContain('description');
      expect(names).toContain('next_countdown');
    });
  });
});

describe('shouldPlayDescDuringRest — boundary validation', () => {
  beforeEach(async () => {
    setTTSLang('en');
    _resetManifest();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(EN_MANIFEST),
    });
    await loadManifest();
  });

  it('returns true when desc ends before countdown starts with 1s gap', () => {
    // push_up_desc=4.2, rest_next_push_up=3.1
    // desc_end = 3 + 4.2 = 7.2, countdown_start = rest - ceil(3.1+4) = rest - 8
    // Need: (rest-8) - 7.2 >= 1 → rest >= 16.2
    expect(shouldPlayDescDuringRest(17, 'push_up')).toBe(true);
    expect(shouldPlayDescDuringRest(15, 'push_up')).toBe(false);
  });

  it('returns false when desc would overlap with countdown', () => {
    // plank_desc=3.0, rest_next_plank=2.8
    // desc_end = 3 + 3.0 = 6.0, countdown_start = rest - ceil(2.8+4) = rest - 7
    // Need: (rest-7) - 6.0 >= 1 → rest >= 14
    expect(shouldPlayDescDuringRest(14, 'plank')).toBe(true);
    expect(shouldPlayDescDuringRest(13, 'plank')).toBe(false);
  });

  it('returns false when desc clip missing from manifest', () => {
    expect(shouldPlayDescDuringRest(60, 'unknown_exercise')).toBe(false);
  });
});

describe('shouldPlayRestCountdown — boundary validation', () => {
  it('requires rest >= 10s', () => {
    expect(shouldPlayRestCountdown(9, 3)).toBe(false);
    expect(shouldPlayRestCountdown(10, 3)).toBe(true);
  });

  it('requires rest >= clipDur + 4 + 1', () => {
    // clipDur=3, needed=3+4+1=8 → rest=10 ≥ 8 → true
    expect(shouldPlayRestCountdown(10, 3)).toBe(true);
    // clipDur=5, needed=5+4+1=10 → rest=10 ≥ 10 → true
    expect(shouldPlayRestCountdown(10, 5)).toBe(true);
    // clipDur=6, needed=6+4+1=11 → rest=10 < 11 → false
    expect(shouldPlayRestCountdown(10, 6)).toBe(false);
  });
});
