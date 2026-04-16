# Train Chat Input — Desktop Redesign

**Context:** Shared input composer for TrainChat (Lobby) and TrainDebrief (Reflect). Mobile UX is fine; desktop feels untethered, cramped, and dead-zoned.

---

## 1. Width & centering on desktop

Match the message column. Composer wraps in the same `max-width: 720px` container the messages use, centered, with the same horizontal padding. Visually it reads as the bottom rail of the conversation, not a separate dock.

Below 720px viewport: edge-to-edge with 16px gutter (current mobile behavior).
At 720-1024px: 640px max, centered.
At 1024px+: 720px max, centered. A subtle 1px top hairline (`#DDD0BA` at 40% opacity) on the wrapper bleeds full-width across the viewport so the composer feels anchored to the page chrome, while the input itself stays column-aligned.

The input sits inside a "card" — `#FDFAF5` surface, 1px `#DDD0BA` border, 16px radius, 12px drop shadow (`rgba(44, 32, 24, 0.04)`). Replaces the floating-icon-on-empty-bg feeling.

## 2. Multi-line textarea height

Desktop at rest: **3 rows (~84px content height)**, font 15px, line-height 1.5. Grows with content up to **180px** then scrolls. The taller default invites longer reflections in Debrief — which is the actual job of that step.

Mobile at rest: **1 row (~40px)**, grows to **120px** max. Unchanged from today, just tightened max.

Both: placeholder uses the i18n string already defined; on Debrief it's a reflection prompt ("How did that session land?"), on Lobby it's coach-y ("Ask your coach anything…").

## 3. Send button

Desktop: **labeled pill button** — "Send" + `↵` glyph, 40px tall, 16px horizontal padding, coral `#C55A3C` bg, white text, 12px radius. Sits bottom-right of the card, separate row from the textarea so it never collides with text. To its left: a muted hint "Enter to send · Shift+Enter for newline" in 12px `#8A7B68`.

Keep **Enter = send, Shift+Enter = newline**. Don't switch to Cmd+Enter — chat convention is Enter, the hint makes it discoverable, and Debrief reflections rarely need multi-paragraph essays. IME composition is honored (see edge cases).

Mobile: keep the **38x38 round coral icon**, inline-end of textarea. No hint text, no label — thumb-sized, glanceable.

## 4. Quick actions while chatting

Yes — but contextual, not random. A **chip strip above the textarea**, inside the same card, separated by a 1px divider. Three behaviors:

- **Empty state (no messages yet):** show the existing `buildSuggestedPrompts` set (already implemented for the welcome screen — reuse, don't duplicate).
- **Mid-conversation:** show **reaction chips** generated from the last assistant message's intent. v1 ships a static fallback set per step:
  - Lobby: "Sounds good", "Make it shorter", "Swap an exercise"
  - Debrief: "Felt great", "Too easy", "Too hard", "Was sore"
- **After user sends:** chips fade out (200ms) until next assistant reply.

Chips: 32px tall, 12px horizontal padding, `#F3EDE3` bg, `#2C2018` text 13px, 16px radius, 1px `#DDD0BA` border. Hover lifts to `#FDFAF5`. Click inserts text into the textarea AND focuses it (doesn't auto-send — user can edit).

Mobile: chips horizontally scroll (no wrap), single row, fade-mask on the right edge. Same content set.

Generation v1 = static per-step. v2 (deferred, file as issue) = derive from last assistant message via small heuristic or Gemini call.

## 5. Mobile fallback

**Same component, CSS-driven.** Breakpoint at 720px:

| Feature | Mobile (<720px) | Desktop (≥720px) |
|---|---|---|
| Card chrome | None — flush bottom bar | Card with border + shadow |
| Width | Full-width, 16px gutter | 720px max, centered |
| Textarea rows | 1 | 3 |
| Textarea max | 120px | 180px |
| Send button | 38px round icon | Labeled pill + shortcut hint |
| Chip strip | Horizontal scroll | Wrapping row |
| Hint text | Hidden | Visible |

No fork. Same JSX, Tailwind responsive classes (`md:` prefix at 720px). Behavior parity — only chrome differs.

---

## Final Spec — Desktop (≥720px)

**Wrapper:** `max-w-[720px] mx-auto px-6 pb-6 pt-3`, sticky bottom, top hairline `border-t border-[#DDD0BA]/40` bleeding viewport-wide via parent.

**Card:** `bg-[#FDFAF5] border border-[#DDD0BA] rounded-2xl shadow-[0_12px_24px_-16px_rgba(44,32,24,0.12)] p-3`.

**Chip strip:** flex-wrap, gap 8px, padding-bottom 10px, border-bottom `1px #F3EDE3`, margin-bottom 10px. Hidden when zero chips.

**Textarea:** `min-height: 84px; max-height: 180px`, font-size 15px, line-height 1.5, color `#2C2018`, placeholder `#8A7B68`, bg transparent, border none, outline none, resize none, padding `8px 4px`, full width.

**Action row:** flex, justify-between, align-center, padding-top 8px.
- Left: hint `text-xs text-[#8A7B68]` — "Enter to send · Shift+Enter for newline"
- Right: Send button `h-10 px-4 rounded-xl bg-[#C55A3C] text-white text-sm font-medium flex items-center gap-1.5`. Icon: arrow-up 16px.

**States:**
- Card focus-within: border `#C55A3C`, shadow intensifies to `0 12px 28px -14px rgba(197, 90, 60, 0.18)`. 150ms ease.
- Send hover: bg `#B14E32`. Active: `#9D4329`. Disabled (empty input or pending): bg `#E8DCC8`, text `#8A7B68`, cursor not-allowed.
- Chip hover: bg `#FDFAF5`, border `#C55A3C`/30. 120ms.
- Reduced motion: drop transitions, keep state colors.

**Keyboard:**
- `Enter` → submit (when not composing IME and input non-empty).
- `Shift+Enter` → newline.
- `Esc` → blur textarea (no clear — too destructive).
- Tab order: chips → textarea → send.
- Send button has `aria-label="Send message"`; hint has `aria-hidden`, exposed via `aria-describedby` on textarea.

---

## Edge cases

**Long messages:** textarea hits 180px and internal-scrolls; send still reachable because action row is outside the scroll area. **IME composition (ja/zh-CN/zh-TW):** track `compositionstart`/`compositionend` — Enter during composition commits the IME selection, never submits. This is the single most important behavior for our 3 CJK locales; test with Google IME, macOS Pinyin, and Kotoeri. **Paste from clipboard:** plain-text only via `onPaste` (strip rich formatting); if pasted content pushes height past 180px, scroll to caret position so user sees where they are. Pasting an image is silently ignored in v1 (the coach is text-only) — defer image upload to a separate ticket.
