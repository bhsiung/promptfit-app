# PromptFit Product Audit — Mia's Notes

## What It Is
- Free, browser-based workout player — no app, no account, no paywall
- ChatGPT integration: describe a workout → GPT builds plan → PromptFit plays it
- 96 exercises with animated demos, voice cues, auto-timers
- Personal trainer replacement for regular people

## Core Features
- Timer-driven playback (not rep-counting)
- Animated exercise demos (2–8 frames per exercise, WebP, responsive)
- Voice-guided (TTS announcements, selectable voices)
- Intelligent rest/set handling, unilateral auto-split (left/right)
- Calorie estimation (MET-based)
- Shareable workout links (plan encoded in URL)
- Exercise library: browseable, searchable, filterable by category

## Exercise Categories (96 total)
- Lower Body: 25
- Push: 15
- Pull: 20
- Core: 20
- Conditioning: ~16

## Pages
- `/` — Landing page (hero, value pillars, how-it-works, sample workout, FAQ)
- `/library` — Exercise browser with search + filters
- `/exercise/:id` — Individual exercise detail (SSR, SEO)
- `/play` — Workout player
- `/about`, `/privacy`, `/terms` — Static

## SEO State (solid foundation)
- SSR on all indexable pages
- Sitemap.xml with 100+ URLs
- robots.txt (disallows /proto, /play, /compile)
- JSON-LD: Organization, FAQPage, HowTo schemas
- OG + Twitter cards on all pages
- Canonical URLs
- Umami analytics with UTM tracking + custom events

## Landing Page Messaging
- Headline: "Say what you need. Move in seconds."
- Value props: Ready in 30s / Any device / No account
- How it works: 4-step visual walkthrough
- Sample workout (try without ChatGPT)
- "Built for doers" — who it's for / not for
- Trust: 96 exercises, 100% animated, 0 data stored
- FAQ: 6 questions covering free tier, privacy, mobile

## Brand Visual
- Morning Linen palette (cream #F9F5EE, espresso #2C2018, tan #8B6F47)
- Fonts: Cormorant Garamond (serif headings) + Outfit (sans body)
- Warm, calm, approachable — NOT neon gym vibes

## Current Tone Assessment
- Confident, action-oriented ("Just go")
- Privacy-forward (multiple data reassurances)
- Slightly techy (ChatGPT integration is front and center)
- Missing: emotional warmth, relatability, "I see you" energy for the target audience
