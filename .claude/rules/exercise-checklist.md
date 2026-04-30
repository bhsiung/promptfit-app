---
paths: ["client/src/lib/exercises.ts", "client/src/lib/imageAssets.ts", "client/src/lib/heroImages.ts", "assets/exercises/**"]
---

# Exercise Change Checklist

When adding, removing, or renaming exercises, **every item must be addressed.**

## Adding a new exercise

| # | What | Where | Command |
|---|------|-------|---------|
| 1 | Add exercise entry | `client/src/lib/exercises.ts` | manual |
| 2 | Add to allowed ID list | `client/src/lib/workoutSchema.ts` → `ALLOWED_EXERCISE_IDS` | manual |
| 3 | Generate animation frames | `assets/exercises/` | Replicate `nano-banana-2` |
| 4 | Resize animations → WebP | `client/public/images/exercises/` | `node tools/resize-frames.mjs {id}` |
| 5 | Register animation assets | `client/src/lib/imageAssets.ts` | `bilateralPair()` / `unilateralSidePair()` |
| 6 | Generate hero image | `client/public/exercise-{id}-hero.*` | `/gen-hero {id}` |
| 7 | Register hero image | `client/src/lib/heroImages.ts` → `HERO_IMAGE_MAP` | manual |
| 8 | Generate TTS voice clip | `client/public/audio/tts/{id}.mp3` | `/gen-tts` |
| 9 | Update GPT exercise reference | `gpt-integration/exercise-reference.md` | manual |
| 10 | Update hardcoded exercise counts | `About.tsx`, `exercises.ts`, `workoutSchema.ts` | grep for old count |
| 11 | Build & verify | — | `pnpm build && wrangler dev` |

**Note on Gemini coach awareness:** the in-app Gemini coach reads its allow-list directly from `client/src/lib/workoutSchema.ts` (`ALLOWED_EXERCISE_IDS`) — adding the ID to step 2 above is enough. There is no second list to maintain in `worker/chatService.ts` (locked down by `worker/chatService.test.ts > CREATE_WORKOUT_TOOL — exercise allow-list`).

## Removing an exercise

| # | What | Where |
|---|------|-------|
| 1 | Remove from `exercises.ts` | `client/src/lib/exercises.ts` |
| 2 | Remove from `imageAssets.ts` | `client/src/lib/imageAssets.ts` |
| 3 | Remove from `heroImages.ts` | `client/src/lib/heroImages.ts` |
| 4 | Remove from GPT reference | `gpt-integration/exercise-reference.md` |
| 5 | Remove from preset workouts | `client/src/lib/presetWorkouts.ts` |
| 6 | Delete source PNGs | `assets/exercises/animation_{id}_*` |
| 7 | Delete hero images | `client/public/exercise-{id}-hero.*` |
| 8 | Delete TTS clip | `client/public/audio/tts/{id}.mp3` |
| 9 | Update `workoutSchema.ts` | `ALLOWED_EXERCISE_IDS` |

## Renaming

Treat as remove old + add new. Check preset workouts and GPT prompts for old ID references.
