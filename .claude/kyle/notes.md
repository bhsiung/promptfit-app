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

## Bug-fix branches review (2026-04-16)

### fix/issue-84-auth-rate-limit
- WARN: `import { createRateLimiter }` placed after `type Bindings` declaration at worker/index.ts:33 — import hoisted by runtime but violates ESM convention. All other imports are at file top.
- WARN: No `Retry-After` header on 429 response — inconsistent with HTTP spec best practices. Other rate-limited endpoints (chat, feedback) also omit it — pre-existing.
- NIT: `AuthContext.tsx` 429 check detects by HTTP status (correct). client-side error key 'rate_limited' is a local constant, not matched to server body — correct approach.
- Extraction of `createRateLimiter` to `worker/rateLimit.ts` is a net positive — good refactor, good test coverage.

### fix/issue-83-tts-log-flooding
- WARN: `visibilitychange` only — iOS Safari often kills tabs without firing it. `pagehide` event is more reliable for iOS. Should add `pagehide` listener alongside.
- Session summary approach is correct; counter clears properly in tests.
- `_getSessionConflictCount` is `_sessionConflictCount` derived from counter, but `_sendSessionSummary` re-derives cancels/errors by filtering `_ttsLog` — dual source. Minor inconsistency, not a bug.

### fix/issue-82-hydration-mismatch
- BLOCKER: Branch has NO commits — all changes are unstaged. Cannot merge without committing.
- `suppressHydrationWarning` on Footer `<p>` is correct (year changes SSR→client on year boundary).
- Pinning `Intl.DateTimeFormat('en-US')` in Terms/Privacy is correct fix.
- `unhandledrejection` filter regex `/error #41[89]|error #42[35]/` mirrors existing `window.onerror` filter — consistent.
- No unit tests added — acceptable (pure correctness fix, no new logic).
