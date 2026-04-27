Generate a hero image for one or more exercise detail pages.

Invoke as: `/gen-hero <exercise_id> [exercise_id ...]`
Example: `/gen-hero cable_crunch dip`

---

## File locations

| What | Path |
|------|------|
| Hero images | `client/public/exercise-{id}-hero.jpg` (hyphens, not underscores) |
| Registration map | `client/src/lib/heroImages.ts` → `HERO_IMAGE_MAP` |
| Exercise catalogue | `client/src/lib/exercises.ts` |

---

## Character selection

Look up `category` in `exercises.ts`, then apply:

| Category | Character | Outfit |
|----------|-----------|--------|
| `push` | Male | Fit man, dark charcoal/gray t-shirt or tank, dark shorts, barefoot |
| `pull` | Male | Fit man, dark charcoal/gray t-shirt or tank, dark shorts, barefoot |
| `lower` | Female | Fit woman, **muted teal racerback sports bra** (slightly desaturated turquoise, NOT bright teal), dark charcoal leggings, barefoot, hair in messy bun ponytail, defined abs, calm focused expression |
| `core` | Female | Same canonical female (see above) |
| `conditioning` | Female | Same canonical female (see above) |
| `stretch` | Female | Same canonical female (see above). Add yoga vibe — calm, soft golden-hour light, gray yoga mat prominent. |

**Reference for canonical character + staging:** `client/public/exercise-v-up-hero.webp` — match this woman's hair, top color/cut, body type, and the room aesthetic exactly across all female-character heroes.

---

## Setting (consistent across all images)

- Warm home gym / home studio
- **Wide-plank hardwood floor (visible warm grain)**
- Warm cream/beige plaster walls
- **Tall window with sheer linen curtain** (left or right depending on subject orientation), **golden-hour light spilling in**
- **Low wooden shelf** with dumbbells, kettlebell, foam roller, water bottle, **monstera plant in terracotta pot**
- **Dark gray yoga mat** under subject
- For exercises needing specific equipment (cable machine, pull-up bar, bench, parallel bars etc.) — include that equipment naturally, keep home gym aesthetic
- **Reference exemplar:** `client/public/exercise-v-up-hero.webp`

---

## Prompt template

```
Editorial fitness photography. [CHARACTER] performing [EXERCISE NAME + PRECISE FORM DESCRIPTION]
in a warm home gym. Hardwood wood floor, warm cream/beige walls, tall window on the left with
linen curtains letting in soft natural daylight. Wooden shelving in background with dumbbells,
kettlebells, water bottle, small plants. Gray yoga mat. Photorealistic, warm tones, wide 16:9
landscape crop, subject fills left-center of frame. No text, no watermarks.
```

**Form description is the most important part.** Be extremely specific:
- Exact body position (kneeling, standing, lying, etc.)
- Where hands/grip are
- Which part of the movement (bottom, mid, top)
- Joint angles if relevant

If the exercise posture is complex or unusual, search for a reference image and pass it to the user to confirm the description before generating.

---

## Model & parameters

**Model:** `google/imagen-4` via Replicate API
**Endpoint:** `POST https://api.replicate.com/v1/models/google/imagen-4/predictions`

```bash
curl -s -X POST "https://api.replicate.com/v1/models/google/imagen-4/predictions" \
  -H "Authorization: Bearer $REPLICATE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "input": {
      "prompt": "YOUR PROMPT",
      "aspect_ratio": "16:9",
      "output_format": "jpg",
      "output_quality": 90
    }
  }'
```

- Ask the user for their Replicate API token at the start of each session — it is not stored in env
- Poll the prediction `GET` URL every ~5s until `status === "succeeded"`
- Rate limit: ~6 req/min on low credit — wait ~10s between requests when batching
- Download from `output` URL (a single string, not an array)

---

## Workflow

### Step 1 — Look up the exercise
Read `exercises.ts` → find the `exercise_id` → note `category`, `name`, `description`, `primary_muscles`, `equipment`.

### Step 2 — Build and review the prompt
Use the template above. For any exercise where form might be ambiguous, describe the exact posture in detail. If unsure, ask the user for a reference image URL first.

### Step 3 — Generate
Run the curl command. Poll until succeeded. Download to `/tmp/exercise-{id}-hero.jpg` first for preview.

### Step 4 — Show the preview
Read the image file so you can see it. Check:
- ✅ Right character gender
- ✅ Right outfit (teal/charcoal for female, charcoal t-shirt for male)
- ✅ Correct exercise being performed with correct form
- ✅ Home gym setting (hardwood floor, cream walls, window on left)
- ✅ No dark commercial gym aesthetic
- ✅ No text or watermarks

If any check fails, regenerate with a more specific prompt. Do not save a bad image.

### Step 5 — Save & compress (JPG + WebP)
```bash
# Compress JPG fallback (quality 85, ~120-160KB)
node -e "require('sharp')('/tmp/exercise-{id}-hero.jpg').jpeg({quality:85}).toFile('client/public/exercise-{id}-hero.jpg')"
# Generate WebP variant (quality 82, ~38% smaller than JPG)
node -e "require('sharp')('/tmp/exercise-{id}-hero.jpg').webp({quality:82}).toFile('client/public/exercise-{id}-hero.webp')"
```
Replicate outputs can be 1MB+. This step ensures all hero images stay in the 100–170KB range.
The Detail page uses `<picture>` with WebP source and JPG fallback, so **both files are required**.

### Step 6 — Register in heroImages.ts
Add to `HERO_IMAGE_MAP` in `client/src/lib/heroImages.ts`:
```ts
{exercise_id}: '/exercise-{exercise_id_with_hyphens}-hero.jpg',
```
Note: filename uses hyphens (`exercise-cable-crunch-hero.jpg`), map key uses underscores (`cable_crunch`).

### Step 7 — Rebuild
```bash
pnpm build
```
This is required for the dev server (`wrangler dev`) to pick up the new image — it serves from `dist/public`, not `client/public` directly.

### Step 8 — Deploy (if ready to go live)
```bash
npm run deploy
```

---

## Batch generation

For multiple exercises: repeat Steps 1–5 for each, spacing ~10s between API calls.
Register all in `HERO_IMAGE_MAP` in a single edit after all images are saved. Then rebuild once.

---

## When adding a brand new exercise (not just regen)

Follow the full **Exercise Change Checklist** in `CLAUDE.md`. Hero image generation is just one step of the process.
