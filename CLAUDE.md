# PromptFit — Project Instructions

> **Caveman rule:** If you can grep it from the code, don't put it here. This file is the source of truth for high-level decisions and workflows only.

## 3rd Party Services & Tools

> **Keep this table up to date.** When adding/removing/changing any external dependency, update this table in the same commit.

| Service | Purpose | Where |
|---------|---------|-------|
| **Cloudflare Workers** | Hosting, deployment, static assets | `wrangler.toml`, `npm run deploy` |
| **Cloudflare D1** | Persistent database (users, workouts, subscriptions) | `drizzle/schema.ts`, `worker/db.ts` |
| **Drizzle ORM** | Type-safe DB access (SQLite dialect, D1 driver) | `drizzle/`, `drizzle.config.ts` |
| **Upstash Redis** | Plan caching, session storage (ephemeral) | `server/redis.ts`, `@upstash/redis` |
| **LogFlare** | Error tracking, structured logs (5M events/month free) | `worker/`, `.dev.vars` |
| **Umami** | Web analytics (privacy-friendly) | `client/src/lib/analytics.ts` |
| **GitHub** | Source control, CI/CD (Actions), issue tracking | `.github/workflows/deploy.yml` |
| **OpenAI TTS** | Pre-generated voice clips (Nova) | `tools/gen-tts/`, `OPENAI_API_KEY` |
| **Replicate** | Animation frames (`nano-banana-2`), hero images (`imagen-4`), videos (`veo-3`) | External → `assets/exercises/` |
| **Hono + tRPC** | HTTP framework + type-safe API | `server/` ↔ `client/src/lib/trpc.ts` |
| **Tailwind CSS** | Utility-first styling, Morning Linen design system | Global |
| **Playwright + Vitest** | E2E + unit testing | `e2e/`, `client/src/lib/*.test.ts` |
| **i18next** | 4 languages (en, ja, zh-CN, zh-TW) | `client/src/locales/` |
| **Google Cloud** | API platform (project: `promptfit-491209`) | Service Account: `promptfit-coach@promptfit-491209.iam.gserviceaccount.com` |
| **Google Gemini** | AI coach chat (free tier, `gemini-2.0-flash`) | `worker/chatService.ts` |
| **Google Search Console** | SEO monitoring | API via `.google-api-key` |
| **PageSpeed Insights** | Lighthouse monitoring | API via `.google-api-key` |
| **Telegram Bot** | Automated alerts | Chat ID: `6815525204`, token in `.telegram-bot-token` |
| **Lucide React** | Icon library (tree-shakeable SVG icons) | `client/src/` (52 files) |

---

## Architecture Philosophy

- **Pure player.** The app is a workout player only. GPT is the brain — no accounts, no login, no workout builder in-app.
- **Router:** wouter. **Build:** Vite → Cloudflare Workers. **Deploy:** `npm run deploy`. **Dev:** `pnpm build && pnpm dev` (binds `0.0.0.0` for LAN access from mobile devices). Wrangler is patched via `patches/wrangler@4.87.0.patch` to ignore `audio/` + `images/` in its `[assets]` watcher — without the patch chokidar leaks fds and miniflare's spawn dies with EBADF on macOS when `dist/public` has 10K+ files. Re-apply on every wrangler bump.
- **Design system:** Morning Linen — grep Tailwind config for tokens.
- **i18n:** 4 languages, 10 JSON files each in `client/src/locales/{lang}/`. Tests enforce completeness.

---

## Workflow — TDD (mandatory)

All new logic must follow Test-Driven Development. No exceptions.

1. **Check existing tests first** — run relevant test files, read them
2. **Write the failing test** — tests must fail (red) before you touch implementation
3. **Implement minimum code** to pass (green)
4. **Repeat** until all tests green, then refactor

| Layer | Test location | Run command |
|-------|--------------|-------------|
| Client logic | `client/src/lib/*.test.ts` | `npm test` |
| E2E | `e2e/*.spec.ts` | `npx playwright test` |
| Rust tools | `src/main.rs` `#[cfg(test)]` | `cargo test` |

**What doesn't need tests:** Pure CSS, file renames, static assets.

---

## Pre-Commit Review Gate

**Before any git commit, run `/kyle`.** No exceptions. This is a blocking requirement.

If tests were modified → also spawn `/alex` for independent verification.

---

## Exercise Changes

When adding/removing/renaming exercises, follow the checklist in `.claude/rules/exercise-checklist.md`. Every item must be addressed.

---

## Animation Pipeline (cross-project)

Source PNGs (1024x1024) in `assets/exercises/` (git-tracked). WebP variants in `client/public/images/exercises/` (gitignored, regenerated).

- Resize: `node tools/resize-frames.mjs {id}`
- Register: `client/src/lib/imageAssets.ts` — `bilateralPair()` / `unilateralSidePair()`
- Pipeline lives in `~/promptfit-internal/` — see that project for Stage 1-3 details

---

## QA Verification

After non-trivial work, spawn `/alex` with original requirements. Skip for CSS tweaks, asset additions, docs-only.

---

## Proto Pages

Never remove proto pages. They're permanent design artifacts at `/proto/demo{x}`. Grep `client/src/App.tsx` for current routes. Use `/new-proto` to add.

---

## Agent Crew

| Agent | Skill | Role |
|-------|-------|------|
| Sophia | `yolo` | Main orchestrator (繁中) |
| Dev | `/dev` | Fullstack implementation |
| Kyle | `/kyle` | Code review, consistency |
| Alex | `/alex` | QA verification |
| Janice | `/janice` | UX design, fitness |
| Mia | `/mia` | Marketing, content |
| Raj | `/raj` | Architecture, SRE |

For complex multi-agent goals: launch Sophia (`yolo`) — she runs the TDD harness and delegates to the worker crew in parallel.

### Utility skills

| Skill | Purpose |
|-------|---------|
| `/synth` | Synthesize multi-source feedback (GPT coach, wife test, Telegram, analytics) into scored, deduped issue drafts |
| `/bear-helper:lighthouse` | One-off PSI check for any URL (regression detection lives in `/health-check`) |
