# Analytics Baseline — 30 Days (as of 2026-03-25)

## Umami API Access
- Endpoint: `https://api.umami.is/v1/websites/2638a737-2e9d-4f8e-af85-46dfcd34bdba`
- Auth header: `x-umami-api-key`

## Summary Stats (30 days)
- **Pageviews:** 255
- **Unique Visitors:** 7
- **Visits (sessions):** 41
- **Bounces:** 6 (bounce rate ~15% — very low, but sample size too small)
- **Total time on site:** 17,810 seconds (~297 min, ~7.2 min avg per session)

## Key Insight
7 visitors, 41 sessions = **~5.9 sessions per visitor**. These are repeat users who come back a lot. Retention is strong; acquisition is zero.

## Top Pages
| Page | Views |
|------|-------|
| `/` (Home) | 6 |
| `/play` | 4 |
| `/library` | 3 |
| `/exercise/*` (various) | 1-2 each |
| `/workout#data=...` (test workouts) | 1-2 each |

Most exercise page views and `/workout` hits are likely dev testing (base64 encoded test data visible in URLs).

## Custom Events (Funnel)
| Event | Count | Note |
|-------|-------|------|
| exercise_advanced | 170 | Exercises completed during workouts |
| exercise_detail_view | 89 | Library detail page views |
| workout_started | 66 | Workouts initiated |
| landing_page_view | 61 | Home page loads |
| plan_loaded | 48 | Workout plans opened |
| workout_completed | 34 | Workouts finished to the end |
| library_search | 23 | Library search used |
| play_demo_click | 13 | Demo button clicks |
| cta_library_click | 8 | "Browse exercises" CTA |
| cta_sample_workout_click | 4 | Sample workout CTA |
| feedback_submitted | 3 | Feedback forms submitted |
| cta_open_chatgpt_click | 1 | ChatGPT CTA (ONE click in 30 days!) |

## Funnel Analysis
- **Start rate:** 66 starts / 48 plans loaded = **138%** (some started multiple times)
- **Completion rate:** 34 completed / 66 started = **52%** (solid for workouts)
- **ChatGPT CTA conversion:** 1/61 landing views = **1.6%** (almost nobody clicks it)

## Devices
| Device | Visitors |
|--------|----------|
| Mobile | 4 |
| Laptop | 2 |
| Desktop | 1 |

## Geography
- All 7 visitors from US (likely all dev/friends)

## Referrers
- Empty (no external referrers — all direct traffic)

## Diagnosis
This is 100% dev traffic + maybe 1-2 friends. Zero organic acquisition yet. But the engagement numbers are promising — whoever uses it actually finishes workouts (52% completion rate is great for fitness apps). The product works; distribution is the bottleneck.

Critical finding: **ChatGPT CTA got 1 click in 30 days.** The primary conversion path is basically dead. Sample workout and library are the actual entry points.
