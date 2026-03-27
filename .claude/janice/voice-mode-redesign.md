# Voice Mode Redesign — 3-Option Segmented Control

## Date: 2026-03-26

## Problem
Current VoicePicker has TWO controls (mute toggle + coaching style) behind a gear popover. This creates 4 possible states, 2 of which are meaningless. Users must open a popover, understand 2 different toggles, and make 2 decisions. Too much friction.

## Decision
Collapse into a single **3-option segmented control**: Mute / Normal / Encouraging

### Options
| Mode | Icon | Behavior |
|------|------|----------|
| Mute | VolumeX | No audio at all |
| Normal | Volume2 | Exercise names + countdown only |
| Encouraging | Sparkles | Tips, encouragement, celebration |

### UX Details
- **Default: Encouraging** (changed from Default/Normal — we want the coach-like experience as the first impression)
- **Persisted in localStorage** under one key (`workout_voice_mode`)
- **No popover needed** — show directly in the player header as a compact segmented control
- **Mobile**: 3 icons only (no labels), tap to cycle or tap specific icon
- **Desktop**: icons + labels visible
- The gear icon / voice selector section is removed — only one voice (Nova) exists anyway

### Pro tip hint
When encouraging mode is active and there's room in the exercise info card during exercise, show a subtle hint:
- "Tip: Tap ⚙ top-right to change voice mode"
- Only show once per session (use sessionStorage flag)
- Show during a rest period, not during exercise (don't distract)

### Implementation
- `VoiceMode` type: `'mute' | 'default' | 'encouraging'`
- Remove separate mute state (`isMuted`/`setMuted` in tts.ts)
- tts.ts `isMuted()` → checks `getVoiceMode() === 'mute'`
- VoicePicker becomes a simple segmented control, no popover
- Default changes from 'default' to 'encouraging'

### Concerns
- Existing users who set 'default' mode will keep their preference (localStorage preserved)
- New users get 'encouraging' by default — this is intentional, we want them to experience the coach
- The "Voice: Nova" section is removed — it's dead UI when there's only 1 voice
