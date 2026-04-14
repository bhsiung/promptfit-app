# /train Flow — Stepper Variants

**Author:** Janice
**Date:** 2026-04-13
**Context:** Three-step Premium journey (Lobby → Player → Debrief) feels disconnected. User wants a persistent at-a-glance progress affordance. Premium-only; guests untouched.

---

## Variant 1 — "Compass Bar" (Classic Horizontal Stepper)

**Positioning:** The familiar checkout-style stepper, polished for a sunlit fitness app.

**Visual.** A 44px-tall row pinned directly under the SiteHeader, full-width, off-white linen background with a 1px hairline divider below. Three nodes spaced evenly: a 20px circle + 11px label beneath. Active node is coral-filled with white numeral; completed is coral-outlined with a checkmark; future is sand-gray outlined. A 1px hairline connector runs between nodes — the segment behind a completed step is coral, otherwise sand. Step labels: **Plan / Move / Reflect**.

**Mobile layout.** 360px viewport: nodes at 18%, 50%, 82%. Total bar is 44px. On Player (B), the bar collapses to a 24px slim variant — just three dots + 1px connector, no labels — so the timer/animation keep the spotlight. Tap the slim bar to peek labels for 2s.

**Transitions.** A→B: node 1 fills, then morphs to checkmark in 220ms; node 2 lifts to active with a soft coral pulse (one cycle, 600ms). B→C: same morph for node 2. C→A: all nodes reset to outline with a 300ms fade — feels like wiping a slate, not regressing.

**Interaction rules.** Completed steps are tappable (returns user to that screen with confirmation if mid-workout). Current step is read-only. Future steps are non-interactive and visually muted.

**Pros.**
- Universally legible — zero learning curve, even for first-timers.
- Slim mode on B preserves workout focus.

**Cons.**
- Eats 44px of vertical real estate on A and C — meaningful on a 500px viewport.
- Three-stepper is a tired pattern; doesn't feel "PromptFit".

**Who it's for.** First-timers, type-A achievers, people who need explicit progress.

---

## Variant 2 — "Journey Ribbon" (Fractional Progress Bar with Inline Labels)

**Positioning:** Ambient, less talky. A horizon line that fills as you move through the day's session.

**Visual.** A 6px coral-on-sand progress bar pinned to the **bottom edge** of the SiteHeader (not its own row). Above the bar, a single line of micro-copy left-aligned: `Plan · Move · Reflect` with the **current word** in coral semibold and the others in sand 50%. Fill animates fractionally: 0% → 33% (mid-A done) → 66% (workout complete) → 100% (debrief sent). On B, the micro-copy hides; only the 6px bar remains visible — total footprint shrinks to 6px during the workout.

**Mobile layout.** 360px: header total height stays 56px; the bar adds 6px below. On B that 6px bar sits directly above the player canvas — invisible enough to ignore, present enough to ground. Thumb zone untouched (bar is at top).

**Transitions.** A→B: bar animates from 16% (chatting) to 50% over 400ms ease-out as the Player mounts. B→C: bar fills to 100% the moment last rep completes, with a one-time soft glow. C→A: bar drains right-to-left over 500ms — narratively says "fresh page".

**Interaction rules.** Bar itself is non-interactive (not enough hit target). The label row above is tappable on completed words only.

**Pros.**
- Smallest viewport cost — practically invisible during workout.
- The fractional fill telegraphs *within-step* progress, which feels alive.

**Cons.**
- Less explicit — some users won't connect "the line growing" with "I'm in step 2".
- Tap targets in the label row are tiny on 320px viewports.

**Who it's for.** Minimalists; users who already get the flow and just want gentle continuity.

---

## Variant 3 — "Trail Markers" (Card Breadcrumb / Pill Group, Top-Left Anchored)

**Positioning:** Friendly, conversational. Three pills that read like a sentence, not a UI.

**Visual.** Top-left of the page (right of the SiteLogo, replacing the page title slot): three small 28px pills in a row with a 6px gap. Each pill: rounded-full, 12px label, 10px horizontal padding. Active pill is filled coral with white text; completed is sand-50 with a checkmark + label; future is sand-20 with strikethrough-light label. Together they read: `✓ Plan  •  Move  •  Reflect`. No connector lines — the rhythm of pills is the connector.

**Mobile layout.** 360px: pill group sits beside the 32px logo, total header height 56px. Pill group is ~180px wide. On B (Player), the pill group **collapses into a single 28px coral pill** showing only `2 / 3 · Move` — saves horizontal space for the workout title. Tap the collapsed pill to expand into the full three-pill row as a 200ms-fade overlay, auto-dismissing after 3s.

**Transitions.** A→B: pill 1 morphs from coral-filled to sand-with-checkmark; pill 2 fades from sand to coral with a 1px scale-up. B→C: same. C→A: full reset — all three pills cross-fade back to initial state (1 active, 2 muted) over 300ms.

**Interaction rules.** Completed pills tappable (with mid-workout confirmation guard). Current pill is the source of truth — tappable too, but no-op (haptic only). Future pills disabled.

**Pros.**
- Lives inside the existing header — **zero net viewport cost on every screen**.
- Reads like language, not a wizard. Matches the "calm, not clinical" voice.

**Cons.**
- Compressed pill on B (`2/3 · Move`) requires the user to learn the abbreviation.
- Top-left placement competes with logo for first-glance attention.

**Who it's for.** Minimalists *and* first-timers — the explicit labels remove ambiguity, the inline placement removes weight.

---

## Recommendation: **Variant 3 — Trail Markers**

It's the only variant that costs **zero vertical pixels** on the Player screen — which is the hardest constraint in the brief. Variant 1 still steals 24px even when slim. Variant 2 is invisible but ambiguous. Variant 3 collapses to a single pill that lives in the header strip you already render anyway, while still announcing "Move" in plain English. It also matches Morning Linen's pill vocabulary (we already use rounded-full coral pills for primary CTAs and category chips), so it lands in the design system instead of next to it.

The conversational `✓ Plan • Move • Reflect` reading makes the whole flow feel like one sentence the user is walking through — exactly the "make it more connected" complaint, addressed verbatim.

## Edge cases to stress-test before committing

1. **Direct deep-link to `/train?id=xxx&done=1`** (e.g., user shares a debrief URL with themselves on another device). Stepper would show steps 1+2 as completed without the user having lived them. Decision needed: do we backfill checks from the workout record, or show a "Resumed" badge instead of a checkmark?
2. **Mid-workout exit** (user taps the home logo or browser-back during B). On return via `/train` they land in A with no `?id` — pill resets to step 1 active. Risk: feels like progress was erased. Mitigation: surface "Resume *Push Day*?" card in lobby, separate from the stepper.
3. **First-ever session, first 3 seconds.** New Premium user lands on `/train` and sees three pills they don't understand yet. Mitigation: on first mount only, animate pill 1 with a one-shot 600ms coral pulse + tiny tooltip "You're in Plan" auto-dismissing after 2.5s.

## Step labels — copy in 4 languages

| Locale | Step 1 (Lobby) | Step 2 (Player) | Step 3 (Debrief) |
|---|---|---|---|
| en | Plan | Move | Reflect |
| ja | 計画 | 運動 | ふり返り |
| zh-TW | 規劃 | 開練 | 回顧 |
| zh-CN | 规划 | 开练 | 回顾 |

For collapsed pill on Player (Variant 3): `2 / 3 · {Step 2 label}` — same translation table, e.g. zh-TW shows `2 / 3 · 開練`, ja shows `2 / 3 · 運動`.
