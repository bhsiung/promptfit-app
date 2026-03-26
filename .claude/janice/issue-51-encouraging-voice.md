# Issue #51 — Encouraging Voice Mode: Janice's Analysis

## Date: 2026-03-26

## Current audio architecture
- Single voice (Nova), ~1,807 clips
- Pro tips already play at 50% mark for exercises >20s
- No queue system — single clip at a time, interrupt model
- VoicePicker popover exists with mute toggle + voice selector
- Manifest.json tracks clip durations for timing

## My concerns with the issue as written
1. "Every 3 seconds" encouragement would CLASH with existing audio (countdown 3-2-1, pro tips)
2. Too-frequent encouragement becomes annoying white noise — Peloton instructors don't talk every 3s
3. No mention of how this interacts with unilateral L/R announcements
4. Scope is huge: 10-15 encouraging phrases × 105 exercises = massive TTS generation

## My recommendation
- NOT every 3 seconds — use natural workout moments instead
- Pro tip at start ✅ (already exists at 50% mark, just move earlier)
- One encouragement at ~60% mark, one at final 5 seconds
- "Encouraging" mode = more audio, not constant audio
- Keep it as a VoicePicker mode toggle, not a separate UI element

## Decision: APPROVED
- Default mode: NO pro tips, minimal audio only
- Encouraging mode: pro tip at +3s, encouragement at 50% and last 5s
- Generic phrases (not per-exercise), randomly rotated
- Spec added to CLAUDE.md for permanence
- Implementation: worktree branch, PR for review
