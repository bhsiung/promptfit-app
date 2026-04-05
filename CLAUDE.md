# PromptFit — Project Instructions

## 3rd Party Services & Tools

> **Keep this table up to date.** When adding, removing, or changing any external dependency, service, or tool, update this table in the same commit.

| Service | Purpose | Where |
|---------|---------|-------|
| **Cloudflare Workers** | Hosting, deployment, static assets | `wrangler.toml`, `npm run deploy` |
| **Upstash Redis** | Plan caching, session storage | `server/redis.ts`, `@upstash/redis` |
| **LogFlare** | Error tracking, structured logs (5M events/month free) | `worker/`, `.dev.vars` LOGFLARE_SOURCE_ID + LOGFLARE_API_KEY |
| **Umami** | Web analytics (privacy-friendly) | `client/src/lib/analytics.ts` |
| **GitHub** | Source control, CI/CD (Actions), issue tracking, feedback API | `.github/workflows/deploy.yml` |
| **OpenAI TTS** | Pre-generated voice clips (Nova) | `tools/gen-tts/`, `OPENAI_API_KEY` |
| **Replicate** | Animation frames (`nano-banana-2`), hero images (`imagen-4`), videos (`veo-3`) | External → `assets/exercises/` |
| **Lucide** | Icon library | `lucide-react` throughout UI |
| **Sharp** | PNG → WebP resize pipeline | `tools/resize-frames.mjs` |
| **Hono** | HTTP framework (worker runtime) | `server/`, worker endpoints |
| **tRPC** | Type-safe API layer | `server/` ↔ `client/src/lib/trpc.ts` |
| **Tailwind CSS** | Utility-first styling | Global, Morning Linen design system |
| **Playwright** | E2E testing | `e2e/`, `playwright.config.ts` |
| **Vitest** | Unit testing | `client/src/lib/*.test.ts` |
| **i18next** | Internationalization | `client/src/lib/i18n.ts`, translation JSONs |
| **Google Cloud** | API platform (project: `promptfit-491209`) | [Console](https://console.cloud.google.com/?project=promptfit-491209), Service Account: `promptfit-coach@promptfit-491209.iam.gserviceaccount.com` |
| **Google Gemini API** | Embedded AI coach chat (free tier, `gemini-2.0-flash`) | `worker/chatService.ts`, `.dev.vars` GOOGLE_API_KEY |
| **Google Search Console** | Search performance, indexing, SEO monitoring | [GSC Dashboard](https://search.google.com/search-console?resource_id=sc-domain%3Apromptfit.coach), API via `.google-api-key` |
| **PageSpeed Insights API** | Lighthouse scores, Core Web Vitals monitoring | API via `.google-api-key` |
| **Telegram Bot** | Automated alerts, daily SEO reports | Chat ID: `6815525204`, token in `.telegram-bot-token` |

---

## Proto Pages

The `/proto` route hosts long-lived design prototype pages for component exploration and design decision reference.

**Never remove proto pages.** They are permanent design artifacts.

**File location:** `client/src/pages/[Name]Proto.tsx`
**Route pattern:** `/proto/demo{x}` — use the next available number (check table below)

### Current proto pages

| Route | File | Description |
|-------|------|-------------|
| `/proto` | `client/src/pages/PlayerProto.tsx` | Player card variants — B: square perimeter timer, C: liquid fill timer |
| `/proto/hero` | `client/src/pages/HeroProto.tsx` | Hero image candidates — 6 AI-generated options |
| `/proto/how-it-works` | `client/src/pages/HowItWorksProto.tsx` | How It Works section — step mockups (Variant A: alternating rows, Variant B: horizontal cards) |
| `/proto/demo1` | `client/src/pages/WorkoutDetailProto.tsx` | Workout detail hero image variants — A: full-bleed, B: editorial split, C: cinematic overlay |
| `/proto/demo2` | `client/src/pages/LibraryHeroProto.tsx` | Library page hero variants — A: slim banner, B: full overlay with search, C: asymmetric split |
| `/proto/demo3` | `client/src/pages/SvgProto.tsx` | SVG vs PNG — vtracer raster→vector comparison for 2 exercises |
| `/proto/demo4` | `client/src/pages/PlayPageDistanceProto.tsx` | Play page distance-readability redesign — A: dark mode, B: split layout, C: minimal card stack |
| `/proto/demo5` | `client/src/pages/RestProto.tsx` | Rest screen redesign — A: centered timer + bottom preview, B: split layout, C: full-screen preview + floating timer, D: matches Player, E: A+D hybrid (recommended) |
| *(next)* | — | Use `/proto/demo6` for the next new proto |

### Adding a new proto page

Use the `/new-proto` skill, or manually:

1. Create `client/src/pages/[Name]Proto.tsx`
2. Register the route in `client/src/App.tsx`:
   ```tsx
   import [Name]Proto from './pages/[Name]Proto';
   // ...
   <Route path="/proto/demo{x}" component={[Name]Proto} />
   ```
3. Add a row to the table above — **never remove existing rows**

---

## Workflow — TDD

All new logic must follow Test-Driven Development. No exceptions.

**Steps for every code change:**

1. **Check existing tests first** — before writing anything, run the relevant test file(s) and read them. If the bug or feature is already described by a test, start from there. If not, that absence is the first thing to fix.
2. **Write the test first** — declare all test cases before touching implementation. Tests must fail at this point (red). A test that passes before the code change means it wasn't testing the right thing.
3. **Confirm failure** — run the suite and verify the new tests fail for the right reason (wrong behaviour), not a compile/import error.
4. **Implement the minimum code** to make one failing test pass (green).
5. **Repeat** — fix tests one by one until all pass.
6. **Refactor** if needed, keeping tests green throughout.

> **Why step 1 matters:** The Detail page's 2-frame bug survived the N-frame refactor because nobody checked whether Detail had tests. It didn't. A 30-second `grep` for existing coverage would have surfaced the gap immediately.

**What counts as "logic":**
- Any new function, module, or utility
- Changes to existing business logic (parsing, state transitions, data transforms)
- Bug fixes — write a failing test that reproduces the bug first, then fix it

**What doesn't require a test:**
- Pure style/CSS changes
- Renaming or moving files with no logic change
- Adding new image assets or static content

**Test locations by layer:**

| Layer | Test location | Run command |
|-------|--------------|-------------|
| Rust tools (`tools/*/`) | `src/main.rs` `#[cfg(test)]` block | `cargo test` inside the tool dir |
| Client logic (`client/src/lib/`) | `*.test.ts` alongside the file | `npm test` |
| E2E / player flows | `e2e/*.spec.ts` | `npx playwright test` |

---

## Pre-Commit Review Gate

**Before creating any git commit, you MUST run `/review`.** No exceptions.

This is a blocking requirement — do not `git commit` until the review is complete. The review catches issues that tests miss: naming, architecture, unnecessary changes, security concerns.

**When test files are modified:** After `/review`, also spawn `/alex` to independently verify the test changes pass in a clean environment. Never self-verify your own test updates.

**Flow:**
1. Make code changes
2. Run tests (`npm test`, `pnpm build`)
3. **Run `/review`** ← mandatory
4. If tests were modified → spawn QA agent for independent verification
5. Fix any issues found
6. Only then: `git commit`

---

## Design System — Morning Linen

| Token | Value | Usage |
|-------|-------|-------|
| Background | `#F9F5EE` | Page bg |
| Surface | `#FDFAF5` | Cards |
| Surface alt | `#F3EDE3` | Button bg, secondary surface |
| Border | `#DDD0BA` | Card borders, dividers |
| Border inner | `#EDE4D4` | Inner dividers |
| Espresso | `#2C2018` | Primary text, CTA buttons |
| Tan accent | `#8B6F47` | Links, highlights |
| Muted | `#B09878` | Secondary text, labels |
| Sage | `#7A9070` | Liquid fill, secondary accents |
| Warning | `#C04A35` | Last-3-seconds, errors |

**Fonts:** Cormorant Garamond (serif, headings/numbers) + Outfit (sans-serif, UI/body)

---

## Animation Image Pipeline

Source PNGs (1024×1024) live in `assets/exercises/` — git-tracked, **not deployed**.
Generated WebP variants live in `client/public/images/exercises/` — **gitignored**, regenerated by the resize script.

### Naming conventions

| What | Pattern |
|------|---------|
| Source PNG | `animation_{id}_{bilateral\|left\|right}_stage{n}_f{n}.png` |
| Generated WebP | `{id}_{side}_f{frame}_{size}.webp` |

### Sizes (4-slot `ExerciseFrameSet`)

| Slot | Width | Used by |
|------|-------|---------|
| `md_1x` | 300px | Library / Detail / Player mobile, 1x |
| `md_2x` | 600px | Library / Detail / Player mobile, 2x retina |
| `lg_1x` | 512px | Player desktop, 1x |
| `lg_2x` | 1024px | Player desktop, 2x retina |

### Commands

| Task | Command |
|------|---------|
| Resize all PNGs → WebP | `node tools/resize-frames.mjs` |
| Resize one exercise | `node tools/resize-frames.mjs dead_bug` |
| Force regenerate | `node tools/resize-frames.mjs --force` |

### Workflow — adding new animation frames

1. Place source PNGs in `assets/exercises/` (must match naming convention)
2. Run `node tools/resize-frames.mjs` → generates WebP in `client/public/images/exercises/`
3. Add/update entries in `client/src/lib/imageAssets.ts` using `bilateralPair()` / `unilateralSidePair()` helpers
4. `pnpm build` to pick up the new files
5. Verify on dev server (`wrangler dev`)

### ExerciseAnimation `size` prop

| Consumer | `size` value |
|----------|-------------|
| Library cards | `300` (default) |
| Detail page | `300` (default) |
| Player mobile (<768px) | `300` (default) |
| Player desktop (≥768px) | `512` |

---

## Exercise Change Checklist

When adding, removing, or renaming exercises, **every item below must be addressed.** Use this as a gate before considering the change complete.

### Adding a new exercise

| # | What | Where | Command / Skill |
|---|------|-------|-----------------|
| 1 | Add exercise entry | `client/src/lib/exercises.ts` | manual edit |
| 2 | Add to allowed ID list | `client/src/lib/workoutSchema.ts` → `ALLOWED_EXERCISE_IDS` | manual edit |
| 3 | Generate animation frames (PNGs) | `assets/exercises/` | Replicate `google/nano-banana-2` |
| 4 | Resize animations → WebP | `client/public/images/exercises/` | `node tools/resize-frames.mjs {id}` |
| 5 | Register animation assets | `client/src/lib/imageAssets.ts` | `bilateralPair()` / `unilateralSidePair()` |
| 6 | Generate hero image (JPG + WebP) | `client/public/exercise-{id}-hero.*` | `/gen-hero {id}` |
| 7 | Register hero image | `client/src/lib/heroImages.ts` → `HERO_IMAGE_MAP` | manual edit |
| 8 | Generate TTS voice clip | `client/public/audio/tts/{id}.mp3` | `/gen-tts` (auto-detects new) |
| 9 | Update GPT exercise reference | `gpt-integration/exercise-reference.md` | manual edit — add numbered row |
| 10 | Update hardcoded exercise counts | `About.tsx`, `exercises.ts` comment, `workoutSchema.ts` comment | grep for old count |
| 11 | Build & verify | — | `pnpm build && wrangler dev` |

### Removing an exercise

| # | What | Where |
|---|------|-------|
| 1 | Remove from `exercises.ts` | `client/src/lib/exercises.ts` |
| 2 | Remove from `imageAssets.ts` | `client/src/lib/imageAssets.ts` |
| 3 | Remove from `heroImages.ts` | `client/src/lib/heroImages.ts` |
| 4 | Remove from GPT exercise reference | `gpt-integration/exercise-reference.md` — renumber |
| 5 | Remove from any preset workouts | `client/src/lib/presetWorkouts.ts` |
| 6 | Delete source PNGs | `assets/exercises/animation_{id}_*` |
| 7 | Delete hero images | `client/public/exercise-{id}-hero.*` |
| 8 | Delete TTS clip | `client/public/audio/tts/{id}.mp3` |
| 9 | Update `workoutSchema.ts` if ID is in the allowed list | `client/src/lib/workoutSchema.ts` |

### Renaming an exercise ID

All of the above applies — treat as remove old + add new. Ensure no preset workouts or GPT prompts reference the old ID.

---

## QA Verification

After completing any non-trivial task (code changes, new features, bug fixes), **spawn the QA agent** to independently verify the work. Do not self-report "done" without QA verification.

**How to spawn QA:** Use the Agent tool with the `/alex` skill prompt, and **prepend the original requirements** so the agent knows what to verify. Format:

```
## Original Requirements
{paste the user's original request verbatim}

## Plan (if any)
{paste the agreed plan or task list}

## What was done
{brief summary of changes made, files touched}
```

The QA agent has NO access to conversation history. If you don't pass the requirements, the agent is blind. **This is your responsibility.**

**When to skip QA:** Pure style tweaks, adding static assets, documentation-only changes.

---

## Voice Modes

The workout player has two voice modes, toggled in VoicePicker. Preference persisted in localStorage.

### Default mode — minimal, non-intrusive

| Phase | Timing | Audio |
|-------|--------|-------|
| Exercise start | 0s | Exercise name + duration/reps |
| Exercise countdown | last 3s | "3", "2", "1" |
| Rest start | 0s | "Rest" |
| Rest mid | timed to fit | "Next up {name}, get ready" |
| Rest countdown | last 3s | "3", "2", "1" |
| Workout start | 0s | "Get ready" |
| Workout end | 0s | "Workout complete!" |

**No pro tips in default mode.**

### Encouraging mode — coach-like, more talkative

| Phase | Timing | Audio |
|-------|--------|-------|
| Exercise start | 0s | Exercise name + duration/reps |
| Exercise | +3s | Pro tip |
| Exercise | 50% mark | Encouragement ("Halfway!", "Keep it up!") |
| Exercise | last 5s | Encouragement ("Almost done!", "Push through!") |
| Exercise countdown | last 3s | "3", "2", "1" |
| Rest start | 0s | "Nice work! Rest." |
| Rest mid | timed to fit | "Next up {name}, get ready" |
| Rest countdown | last 3s | "3", "2", "1" |
| Workout start | 0s | "Get ready" |
| Workout end | 0s | "Amazing job! Workout complete!" |

### Encouraging phrases (generic, not per-exercise)

Rotate randomly, avoid repeating the same phrase back-to-back.

**Mid-exercise (50%):** "Halfway there!", "Keep it up!", "Looking good!", "You got this!", "Stay strong!", "Nice pace!"
**Final push (last 5s):** "Almost done!", "Push through!", "Finish strong!", "Last few seconds!", "You're almost there!"
**Rest start:** "Nice work!", "Great set!", "Well done!", "Solid effort!"
**Workout complete:** "Amazing job! Workout complete!", "You crushed it! Workout complete!"

---

## i18n — Internationalization

The app supports 4 languages: English, 日本語, 简体中文, 繁體中文.

### Localization Files Organization

**Location:** `client/src/locales/{lang}/`

**Languages:** `en`, `ja`, `zh-CN`, `zh-TW`

**Files per language** (10 files, consistent across all 4):

| File | Purpose | Content |
|------|---------|---------|
| `common.json` | Global UI strings, nav, footer, equipment, difficulty, muscle groups, accessibility labels, errors, loading states | Equipment types, difficulty levels, muscle names, action buttons, error messages |
| `home.json` | Landing page sections | Hero, how-it-works, value pillars, testimonials, FAQ, sample workouts, CTA |
| `about.json` | About page | Team, mission, values |
| `programs.json` | Programs/browse workouts UI + preset workout titles | Category names, descriptions, duration strings, difficulty levels, preset workout titles & descriptions |
| `player.json` | Workout player UI | Timer, controls, voice cues, feedback, completion messages |
| `library.json` | Exercise library UI | Filters, search, sorting, empty states |
| `detail.json` | Exercise detail page | Instructions, muscles, difficulty, cues |
| `exercises.json` | Exercise names & descriptions | `{id}.name`, `{id}.description` for all 100 exercises |
| `terms.json` | Terms of service content | Sections and legal text |
| `privacy.json` | Privacy policy content | Sections and privacy details |

### Key Translation Patterns

**1. Exercise Names & Descriptions** (`exercises.json`)
```json
{
  "push_up": {
    "name": "Push-up",
    "description": "Classic upper body..."
  }
}
```
Used in: ExerciseAnimation, Detail page, Player, Library

**2. Equipment Keys** (`common.json` → `equipment.*`)
```json
{
  "equipment": {
    "none": "None",
    "dumbbell": "Dumbbell",
    "kettlebellDumbbell": "Kettlebell + Dumbbell"
  }
}
```
Map preset data: `{ equipment: "None" }` → `equipment.none` translation key

**3. Difficulty Levels** (`common.json` → `difficulty.*`)
```json
{
  "difficulty": {
    "beginner": "Beginner",
    "intermediate": "Intermediate",
    "advanced": "Advanced"
  }
}
```

**4. Duration** (`programs.json` → `duration.*`)
```json
{
  "duration": {
    "10min": "10 min",
    "12min": "12 min",
    "15min": "15 min",
    "20min": "20 min",
    "25min": "25 min",
    "30min": "30 min"
  }
}
```

**5. Preset Workout Titles & Descriptions** (`programs.json` → `presets.*`)
```json
{
  "presets": {
    "15-Min Bodyweight Burn": {
      "title": "15-Min Bodyweight Burn",
      "description": "No equipment needed..."
    }
  }
}
```

### i18n Architecture

**Setup:** `client/src/lib/i18n.ts`

```tsx
// Usage in components
const { t } = useTranslation('common');           // global strings
const { t: tHome } = useTranslation('home');      // page-specific
const { t: tEx } = useTranslation('exercises');   // exercise names
```

**Data Structure Translation Pattern:**

For data from `presetWorkouts.ts` (equipment, difficulty, duration):
```tsx
// Instead of rendering raw: {workout.equipment}
// Use translation key mapping:
import { equipmentKey, durationKey } from './path';

const equipmentTranslated = tc('equipment.' + equipmentKey(workout.equipment),
  { defaultValue: workout.equipment });
const durationTranslated = tProg(durationKey(workout.duration),
  { defaultValue: workout.duration });
```

### Adding a New Translation Key

1. **Add to all 4 language files** under the same namespace:
   ```json
   // en/common.json
   { "actions": { "newKey": "New Action" } }

   // zh-TW/common.json
   { "actions": { "newKey": "新動作" } }

   // zh-CN/common.json
   { "actions": { "newKey": "新操作" } }

   // ja/common.json
   { "actions": { "newKey": "新しいアクション" } }
   ```

2. **Use in component:**
   ```tsx
   const { t } = useTranslation('common');
   return <button>{t('actions.newKey')}</button>;
   ```

3. **Run tests:** `npm test` verifies all keys exist in all languages

### Completeness Validation

**Test:** `client/src/lib/i18n-completeness.test.ts`

Checks:
- All languages have same file sets
- All keys exist in all languages (no missing translations)
- No orphaned keys (keys in one language but not others)
- JSON validity

**Hardcoded Text Detection**

**Test:** `client/src/lib/i18n-hardcoded.test.ts`
**ESLint Rule:** `no-untranslated-text` (error)

Detects hardcoded text in JSX and enforces translation. Ignores:
- UI library components (`client/src/components/ui/`)
- Proto pages (`Proto.tsx` files)
- ComponentShowcase page
- Technical strings (API paths, CSS, single words, symbols)

### Adding a New Language

1. Create folder: `client/src/locales/{lang}/`
2. Copy all 10 JSON files from `en/`
3. Translate all content
4. Run tests: `npm test` — coverage will verify completeness
5. Update `i18n.ts` to add language option
6. Update language switcher UI

---

## Architecture Notes

- **Router:** wouter
- **Build:** Vite → `dist/public` → Cloudflare Workers (`wrangler deploy`)
- **Deploy:** `npm run deploy`
- **Dev:** `wrangler dev` (needs `pnpm build` first)
