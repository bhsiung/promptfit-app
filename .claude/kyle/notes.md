# Kyle Notes — PromptFit

## Patterns established
- `as any` for Hono logger context (`c.get('_logger' as any)`) is pre-existing, not a new issue
- `as any` for `lang` in getMetaForRoute is pre-existing
- Tool handler args use `Record<string, unknown>` + runtime narrowing — correct pattern
- `buildSessionCookie` / `parseSessionCookie` pattern from `client/src/lib/auth` shared across worker boundary

## Known pre-existing issues
- 7 e2e timer/rest tests fail — unrelated to features
- ChatWidget deleted (replaced by TrainCoachPanel) — resolved
- index 794kB chunk warning — pre-existing

## Wave 2+3 (Pro tier revamp, 2026-04-13)
- chatService: PDP builder, 3 new Gemini tools, tool-call loop, leak defense
- Auth gate added to /api/chat and /api/chat/initiate (getSessionUser)
- initiateChat: new public entrypoint for coach-initiated opens

## Issues found in Wave 2+3 review (status 2026-04-13)
- ~~BLOCKER: ChatWidget.tsx CHAT_CHAT_STORAGE_KEY typo~~ — ChatWidget.tsx deleted
- ~~BLOCKER: runToolLoop missing model turn~~ — Fixed at chatService.ts:810
- ~~SHOULD FIX: DB binding~~ — binding = "DB" matches Bindings type. ✓
- SHOULD FIX (open): log_workout_feedback UPDATE filters only by userId, ignoring planId in WHERE clause (chatService.ts:669–675). Comment says narrowed but code doesn't. Risk: feedback attaches to wrong row if user has multiple workouts.
- NIT (open): useChatSession.ts:3 and chatSession.ts:2 reference deleted "ChatWidget and PlayerChat".
