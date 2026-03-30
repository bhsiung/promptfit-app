# PromptFit — AI-Powered Personal Trainer

A modern web app that transforms AI-generated workout plans into guided, real-time exercise sessions with animations, timers, voice cues, and completion tracking.

**Live:** https://promptfit.coach

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and pnpm
- Cloudflare account (for deployment)

### Development

```bash
# Install dependencies
pnpm install

# Build (required before running dev server)
pnpm build

# Start local dev server
wrangler dev

# Run unit tests
npm test

# Run E2E tests
npx playwright test

# Format code
npm run format

# Type check
npm run check
```

**Dev server runs at:** http://localhost:8787

---

## 📖 Documentation

**Start here:**

1. **[Documentation Index](/.claude/projects/-Users-bearhsiung-promptfit-app/memory/documentation_index.md)** — Maps every doc to "I need to..."
2. **[CLAUDE.md](/CLAUDE.md)** — Project guidelines (design, i18n, TDD, asset pipeline, QA, voice modes)
3. **[SCHEMA.md](/SCHEMA.md)** — Workout JSON format & 100 exercise IDs

**Deep dives:**

- **[API & Routes](/doc/API-ROUTES.md)** — tRPC endpoints, client usage, error handling
- **[Asset Management](/doc/ASSET-MANAGEMENT.md)** — Animations, hero images, audio, fonts
- **[Component API](/doc/COMPONENT-API.md)** — UI components, props, state management

---

## 🏗️ Project Structure

```
├── client/src/
│   ├── pages/               # Routes (Home, Library, Programs, Detail, Player)
│   ├── components/          # React components (UI, workout player, sections)
│   ├── lib/                 # Utilities (exercises, workoutSchema, i18n, analytics, etc.)
│   ├── hooks/               # React hooks (useWorkoutPlayer, useAuth, etc.)
│   ├── locales/             # Translations (en, ja, zh-CN, zh-TW)
│   ├── contexts/            # React Context (LangContext, ThemeContext)
│   └── App.tsx
├── server/                  # tRPC router, plan service, auth, LLM integration
├── worker/                  # Cloudflare Worker entry point
├── doc/                     # Documentation (API, Assets, Components)
├── assets/                  # Source exercise animations (PNG, 1024×1024)
├── client/public/           # Served assets (WebP, JPG, audio, fonts)
├── tools/                   # Build tools (resize-frames, gen-tts)
├── gpt-integration/         # Claude system prompt, exercise reference
├── e2e/                     # End-to-end tests (Playwright)
├── drizzle/                 # Database schema (Drizzle ORM)
└── CLAUDE.md                # Project instructions (read this!)
```

---

## 🎯 Core Features

### 1. **Exercise Library**
- 100+ exercises with animations
- Filterable by muscle, equipment, difficulty
- Multi-language exercise names & descriptions

### 2. **Workout Player**
- Frame-by-frame animation guide
- Countdown timers (liquid fill or perimeter)
- Voice cues (default or encouraging)
- Play/pause/skip controls
- Exercise info (duration, muscles, tips)

### 3. **Pre-Built Programs**
- 14 ready-to-go workout programs
- Organized by goal (Quick, Core, Lower, Upper, Cardio, Mobility)
- Duration, difficulty, equipment badges

### 4. **AI Coach Integration**
- Seamless ChatGPT link for custom workout generation
- JSON-based plan format (queryable via API)
- Stable content-addressed URLs (same plan = same ID)

### 5. **Internationalization**
- **4 languages:** English, 日本語, 简体中文, 繁體中文
- URL-based routing (`/en/`, `/ja/`, `/zh-TW/`, `/zh-CN/`)
- 10 translation files per language
- Hardcoded text detection via ESLint

### 6. **Accessibility**
- Full keyboard navigation
- Screen reader support (aria-labels)
- Responsive design (mobile to desktop)

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 19 + TypeScript 5.9
- **Router:** Wouter (lightweight)
- **Styling:** Tailwind CSS 4 + custom CSS
- **UI Components:** Radix UI + shadcn/ui
- **i18n:** i18next + react-i18next
- **Build:** Vite 7 (SSR target)
- **Testing:** Vitest (units) + Playwright (E2E)

### Backend
- **API:** tRPC 11 (type-safe RPC)
- **Runtime:** Cloudflare Workers
- **Database:** Drizzle ORM
- **Cache:** Upstash Redis
- **LLM:** Claude API

### DevOps
- **Build:** Vite
- **Deployment:** Cloudflare Workers (`wrangler deploy`)
- **CI/CD:** GitHub Actions (push to main → auto-deploy)
- **Monitoring:** Umami analytics

---

## 📋 Key Workflows

### Adding a New Exercise

**Checklist:** See [CLAUDE.md](/CLAUDE.md) → "Exercise Change Checklist"

1. Add to `exercises.ts`
2. Generate 4 animation frames (PNG, 1024×1024)
3. Convert PNGs to WebP: `node tools/resize-frames.mjs {id}`
4. Register animations in `imageAssets.ts`
5. Generate hero image with `/gen-hero {id}` skill
6. Register hero in `heroImages.ts`
7. Generate TTS clips with `/gen-tts`
8. Update GPT exercise reference
9. Update hardcoded exercise counts
10. Test: `pnpm build && wrangler dev`

### Adding a New Language

1. Create folder: `client/src/locales/{lang}/`
2. Copy all 10 JSON files from `en/`
3. Translate content
4. Update `i18n.ts` to add language option
5. Run tests: `npm test`

### Adding a Component

1. Create `.tsx` file in appropriate folder
2. Add JSDoc comments for props
3. Write unit test (`.test.ts` alongside)
4. Ensure no hardcoded text (use `t()`)
5. Run tests: `npm test`

---

## 🧪 Testing

**Unit Tests (client + server):**
```bash
npm test                              # Run all
npm test -- client/src/lib            # Single file
npm test -- --coverage                # With coverage
```

**E2E Tests (Playwright):**
```bash
npx playwright test                   # Run all
npx playwright test --headed          # Visual mode
npx playwright test workout.spec.ts   # Single spec
```

**Pre-commit checks:** 100% lib coverage required

---

## 🚢 Deployment

### Production

```bash
npm run deploy
# Builds client + SSR, deploys to Cloudflare Workers
```

**Process:**
1. `git push` to main → GitHub Actions triggers
2. Runs `npm test` + `npm run build` + `npx playwright test`
3. If all pass, auto-deploys via `wrangler deploy`

### Local Testing

```bash
pnpm build
wrangler dev
# Visit http://localhost:8787
```

---

## 📊 Architecture Decisions

### Design System (Morning Linen)

Warm, approachable aesthetic with:
- Cream/beige background (#F9F5EE)
- Muted earth tones (sage #7A9070, tan #8B6F47)
- Serif (Cormorant) for headings, sans-serif (Outfit) for UI
- See [CLAUDE.md](/CLAUDE.md) for full palette

### TDD-First

All new logic requires tests first:
1. Write failing test
2. Implement code (green)
3. Refactor (green)

See [CLAUDE.md](/CLAUDE.md) → "Workflow — TDD"

### Proto Pages (Design Artifacts)

Permanent design reference pages at `/proto` routes:
- `/proto` — Player card variants
- `/proto/hero` — Hero image candidates
- `/proto/demo{1-4}` — Feature explorations

**Never remove proto pages.**

### Asset Pipeline

- **Source:** PNGs in `/assets/exercises/` (git-tracked)
- **Process:** `node tools/resize-frames.mjs` → WebP variants
- **Output:** `/client/public/images/exercises/` (4 sizes per exercise)
- **Registration:** `client/src/lib/imageAssets.ts`

### i18n Architecture

- **URL-based routing:** `/en/`, `/ja/`, `/zh-CN/`, `/zh-TW/`
- **Browser locale detection:** Auto-redirect if supported
- **Shared schema:** All 4 languages have identical file structure
- **ESLint enforcement:** `no-untranslated-text` rule (error)
- **Validation:** Test suite checks completeness

---

## 🐛 Troubleshooting

### `wrangler dev` fails after UI changes

Solution: `pnpm build && wrangler dev`

(Always rebuild when changing TypeScript/JSX)

### Tests failing with "module not found"

Solution: `pnpm install`

### i18n completeness test fails

Check: Did you add a new translation key to all 4 language files?

Each key must exist in `en/`, `ja/`, `zh-CN/`, and `zh-TW/` versions.

### Image not loading in player

Check: Is the WebP file in `/client/public/images/exercises/`?

Run: `node tools/resize-frames.mjs {exercise_id}`

---

## 📞 Support

**Questions?**

- Check [Documentation Index](/.claude/projects/-Users-bearhsiung-promptfit-app/memory/documentation_index.md)
- Read [CLAUDE.md](/CLAUDE.md) for project guidelines
- Review [SCHEMA.md](/SCHEMA.md) for data format
- See [`/doc/`](/doc/) for API, Assets, Components reference

---

## 📝 License

Proprietary — PromptFit Inc.

---

## 🎨 Design Credits

- **Logo:** Coral kettlebell with prompt symbol
- **Design System:** Morning Linen (warm, approachable)
- **Fonts:** Cormorant Garamond (serif), Outfit (sans-serif)
- **Colors:** Earth tones, accessibility-first contrast ratios

---

**Built with ❤️ by PromptFit**

