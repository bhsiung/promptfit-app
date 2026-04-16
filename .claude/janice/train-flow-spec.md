# /train Flow Spec — Coach-Guided Journey

**Author:** Janice (UX + fitness)
**Date:** 2026-04-13
**Context:** Pro tier launch revamp — /train becomes the core authed experience

## State Machine (authed path)

```
    A. LOBBY (chat-only)              /train              PDP: first_open | returning_open
         │
         │ user clicks [▶ Start Workout] link in coach reply
         ▼
    B. PLAYER (focus mode)            /train?id=xxx       idle → countdown → playing → rest → ...
         │
         │ last exercise completes
         ▼
    C. DEBRIEF (chat + pinned summary) /train?id=xxx&done=1   PDP: post_workout (auto-fires)
         │
         │ "Plan something new" / close tab / revisit
         ▼
      (back to A)
```

**Guest path:** anon + `?id` → straight into B, ends on existing CompletionScreen. Guests skip A and C entirely (no auth = no coach chat).

## Step Specs

### A. Lobby — "what are we doing today?"
- Trigger: authed, no `?id`
- Visual: full-viewport TrainChat. SiteLogo + "Coach" header. Recent Workouts strip (horizontal scroll, 3 cards) above input. First-timers see welcome card + 3 suggested prompts instead.
- CTA: input field; coach reply contains `[▶ Start Workout]` once a plan exists
- Rationale: blank chat is a blank-canvas problem. Recent strip = one-tap repeat for highest-value returning action.

### B. Player — focus mode
- Trigger: `?id` present
- Visual: existing Train.tsx. **Coach drawer minimized to bottom-right pill during playing/countdown.** Pill expands to a card during `rest` showing next exercise + "ask coach" tap target.
- Rationale: glanceability rules. Rest is the only moment coaching questions make sense.

### B-mid. Coach quick-ping during workout
- Trigger: tap coach pill mid-rest
- Visual: bottom sheet slides up ~60% viewport, player visible behind scrim. "Quick question — your workout is paused" header + Resume button.
- Behavior: opening pauses timer, closing resumes.
- Rationale: sweaty thumbs need bottom sheet on mobile, not side drawer.

### C. Debrief — coach opens with "How did that feel?"
- Trigger: workout reaches last step → `?done=1` appended
- Visual: **full chat screen** (NOT drawer overlay). Pinned summary card at top (sticky, ~96px): trophy + title + duration + kcal + Restart/Browse overflow. Coach auto-fires `post_workout` PDP and speaks first.
- Suggested chips: "Felt great", "Too easy", "Knees a bit sore", "Same again tomorrow"
- Rationale: post-workout (first 60s after last rep) is the highest-engagement coaching moment. Promote from button to screen.

**Guest exception:** guests get the existing CompletionScreen with copy-snippet card (their retention loop is paste-into-ChatGPT, not native chat).

## Returning User (2 days later)
- Lands on A. Coach auto-fires `returning_open` PDP with last workout context.
- Recent strip highlights last workout; one tap repeats.

## Mobile Layout
- A & C: full-screen chat (no drawer)
- B: bottom-right pill → bottom sheet (thumb zone, swipe-down dismissible)
- Never split-screen on mobile

## Edge Cases
- **Mid-intake drop-off:** session persists via `useChatSession.restoreOnMount`
- **Invalid plan from Gemini:** Train detects 404/schema error → bounce to A with toast + auto-send system retry message
- **Network blip mid-chat:** inline error bubble with Retry, don't kick to lobby
- **Guest with no `?id`:** show marketing landing or redirect home — never the chat
- **Refresh during B:** stays in B (URL has `?id`), history intact
- **Debrief PDP fails:** static fallback "How did that go?" + suggested chips
- **Multiple workouts per session:** after C, offer "Continue conversation" vs "Start fresh"

## Key UX Decisions
1. **Three URLs, one mental model.** `/train` → `/train?id=` → `/train?id=&done=1`. One place, three rooms.
2. **Drawer dies during workout, bottom sheet lives.** Side drawers are desktop thinking.
3. **Debrief gets promoted from button to screen.** Biggest retention lever — don't hide it.
4. **Recent workouts strip in lobby.** Repeat-last is the #1 returning action; surface without typing.
5. **Guest path untouched.** Hard constraint preserved.

## Implementation Phasing (added by me after reading spec)

**Wave 1 (this session) — core flow:**
- URL state machine A/B/C
- Debrief full-screen (C) replacing CompletionScreen-fires-drawer pattern
- Invalid-plan bounce back to lobby
- e2e coverage for full authed + guest flows

**Wave 2 (follow-up issue) — polish:**
- Recent workouts strip in lobby (needs `workout_history` query)
- Bottom-sheet drawer on mobile (current is side drawer)
- Coach-pill collapse during playing
- Suggested chips after debrief PDP
