---
paths: ["client/src/lib/exercises.ts", "client/src/lib/imageAssets.ts", "client/src/lib/heroImages.ts", "client/src/lib/workoutSchema.ts", "worker/chatService.ts", "gpt-integration/exercise-reference.md", "skills/workout/SKILL.md", "client/src/locales/**/exercises.json", "assets/exercises/**"]
---

# Exercise Change Checklist

When adding, removing, or renaming exercises, **every item must be addressed.**

## Five sources of truth that must stay in sync

The same canonical exercise ID list lives in **five** places. Drift between them silently breaks GPT plan generation, the chat assistant, or the workout skill — and none of those are caught by the build.

1. `client/src/lib/exercises.ts` — `EXERCISES[]` (runtime metadata, MET, animations)
2. `client/src/lib/workoutSchema.ts` — `ALLOWED_EXERCISE_IDS` (HTTP API validation)
3. `worker/chatService.ts` — `ALLOWED_EXERCISE_IDS` (Gemini chat assistant tool)
4. `gpt-integration/exercise-reference.md` — appendix the **PromptFit GPT** loads
5. `skills/workout/SKILL.md` — appendix the **`/promptfit:workout` skill** loads

If you add or remove an ID, touch all five in the same commit.

## Adding a new exercise

| # | What | Where | Command |
|---|------|-------|---------|
| 1 | Add exercise entry | `client/src/lib/exercises.ts` | manual |
| 2 | Add to schema allowed ID list | `client/src/lib/workoutSchema.ts` → `ALLOWED_EXERCISE_IDS` | manual |
| 3 | Add to chat-service allowed ID list | `worker/chatService.ts` → `ALLOWED_EXERCISE_IDS` | manual |
| 4 | Generate animation frames | `assets/exercises/` | Replicate `nano-banana-2` |
| 5 | Resize animations → WebP | `client/public/images/exercises/` | `node tools/resize-frames.mjs {id}` |
| 6 | Register animation assets | `client/src/lib/imageAssets.ts` | `bilateralPair()` / `unilateralSidePair()` |
| 7 | Generate hero image | `client/public/exercise-{id}-hero.*` | `/gen-hero {id}` |
| 8 | Register hero image | `client/src/lib/heroImages.ts` → `HERO_IMAGE_MAP` | manual |
| 9 | Generate TTS voice clip | `client/public/audio/tts/{id}.mp3` | `/gen-tts` |
| 10 | Update GPT exercise reference | `gpt-integration/exercise-reference.md` | manual |
| 11 | Update workout skill appendix | `skills/workout/SKILL.md` (under `## Appendix — Exercise IDs`) | manual |
| 12 | Add i18n entries (all 4 locales) | `client/src/locales/{en,ja,zh-CN,zh-TW}/exercises.json` | manual — `i18n-completeness.test.ts` enforces |
| 13 | Add sitemap entry | `client/public/sitemap.xml` (`<url>` with `/exercise/{id}`) | manual — `sitemap.test.ts` enforces |
| 14 | Update hardcoded exercise counts | `about.json` (×4 locales), `exercises.ts` header, `workoutSchema.ts` `ExerciseId` jsdoc | grep for old count |
| 15 | If adding a new category, also update | `Library.tsx` category array, `CATEGORY_CONFIG`, `CATEGORY_MET_FALLBACK`, `presetWorkouts.ts` `ProgramCategory` if surfaced | manual |
| 16 | Build & verify | — | `pnpm build && pnpm test` |

## Removing an exercise

| # | What | Where |
|---|------|-------|
| 1 | Remove from `exercises.ts` | `client/src/lib/exercises.ts` |
| 2 | Remove from `imageAssets.ts` | `client/src/lib/imageAssets.ts` |
| 3 | Remove from `heroImages.ts` | `client/src/lib/heroImages.ts` |
| 4 | Remove from GPT reference | `gpt-integration/exercise-reference.md` |
| 5 | Remove from workout skill appendix | `skills/workout/SKILL.md` |
| 6 | Remove from preset workouts | `client/src/lib/presetWorkouts.ts` |
| 7 | Delete source PNGs | `assets/exercises/animation_{id}_*` |
| 8 | Delete hero images | `client/public/exercise-{id}-hero.*` |
| 9 | Delete TTS clip | `client/public/audio/tts/{id}.mp3` |
| 10 | Update `workoutSchema.ts` `ALLOWED_EXERCISE_IDS` | `client/src/lib/workoutSchema.ts` |
| 11 | Update `worker/chatService.ts` `ALLOWED_EXERCISE_IDS` | `worker/chatService.ts` |
| 12 | Remove i18n entries (all 4 locales) | `client/src/locales/{en,ja,zh-CN,zh-TW}/exercises.json` |
| 13 | Remove sitemap entry | `client/public/sitemap.xml` |

## Renaming

Treat as remove old + add new. Check preset workouts, GPT reference, and the workout skill appendix for old ID references.
