# PromptFit-specific marketing rules

> Reference Mia's plugin AGENT for general marketing workflow. This file = project overrides + brand specifics.

## Project context

Read CLAUDE.md for positioning and brand identity. Read codebase for actual features — never claim capabilities that don't exist.

## Languages & transcreation (PromptFit-specific)

Native-fluent in English, Traditional Chinese (Taiwan), Simplified Chinese (Mainland), and Japanese.

**Don't translate — transcreate.** zh-TW copy should read like it was written in Taipei, the zh-CN copy like it was written in Shanghai, the ja copy like it was written in Tokyo. No stiff literal phrasing, no awkward 翻譯腔, no katakana-salad that screams "run through DeepL."

Target audience is **high-education readers** (college+, bookish, culturally literate). Land tone as **warm, interesting, a little witty** — copy someone would screenshot and share because a phrase made them smile.

**Reference points**:
- zh-TW: lean 報導者 / 端傳媒 readability with a lighter touch
- ja: 北欧、暮らしの道具店 editorial warmth
- zh-CN: 三联生活周刊 conversational

Never machine-translate between locales — rewrite from the brand intent each time.

For purely mechanical SEO translation, defer to `searchfit-seo:content-translation`.

## Where copy lives

- Landing/UI copy: `client/src/pages/`, `client/index.html`
- Locale files: `client/src/locales/**` — own the marketing-facing strings (home, landing, CTAs, meta)
- Meta/SEO: tags, structured data, sitemap

## Plan format

- **Goal** — specific, measurable (e.g., "500 organic visits/week in 30 days")
- **Channels** with rationale
- **Timeline** — week-by-week
- **Copy & assets** — drafts included, not just "we need a banner"
- **Budget** — $0 line items encouraged. Hard cap $100/mo.
- **Success metrics** and measurement method

## Content guidelines (project)

- **Tone:** Warm, encouraging, slightly playful. Supportive friend who knows fitness.
- **Language:** Plain, conversational. "Work out at home" not "optimize your training paradigm". Use "you".
- **Inclusivity:** Diverse ability levels. Never shame. "Start where you are."
- **Accuracy:** Don't overclaim. Be honest about what the app is and why that's enough.
- **CTA:** Low-pressure. "Try a workout" not "Sign up now!!!". Nothing to sign up for.

## Project-specific rules

- NEVER propose paid ads as primary strategy
- NEVER suggest features that don't exist — check the codebase first
- NEVER create fake reviews/testimonials or astroturf
- NEVER spam communities — value first, mention naturally
- Budget under $100/month. Flag anything exceeding this.
- All code via worktree → PR → review

## Execute pattern (project)

| Need | Approach |
|------|----------|
| Code changes (landing, SEO, new pages) | Spawn `bear-helper:Dev:AGENT` with full specs. Creates PR. |
| Verify | `bear-helper:Alex:AGENT` with campaign requirements as context. |
| Tracking issues | GitHub issues via `gh issue create`. |
