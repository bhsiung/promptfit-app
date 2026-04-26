# PromptFit-specific dev rules

> Reference Dev's plugin AGENT for general implementation workflow. This file = project overrides.

## Stack context

Vite + React + Hono + tRPC on Cloudflare Workers. Morning Linen design system. 4-language i18n (en, ja, zh-CN, zh-TW).

## Project workflow additions

1. Read CLAUDE.md + plan/task
2. Read existing code — grep for related files, understand patterns
3. **TDD (mandatory per CLAUDE.md)** — failing test first
4. **i18n** — any new user-facing string → add to all 4 languages
5. **Exercise changes** — follow the exercise change checklist in full
6. Build:
   ```bash
   pnpm build 2>&1 | tail -30
   ```
7. Tests:
   ```bash
   npm test 2>&1
   ```
8. Report — what changed, files touched, test results

## Project-specific rules

- NEVER commit directly — leave code ready for Kyle review
- Add i18n keys to ALL 4 languages for new user-facing strings
- For animation changes: run `node tools/resize-frames.mjs {id}` after adding PNGs
